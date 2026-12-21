"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { trackPixel } from "@/lib/metaPixel";
import {
  DeliveryAddressFormFields,
  AddressFormValues,
  emptyAddressForm,
} from "@/components/delivery/DeliveryAddressFormFields";
import { Card, PageHeader } from "@/components/ui/PageElements";
import {
  createDeliveryAddress,
  DeliveryAddress,
  formatDeliveryAddressLine,
  listDeliveryAddresses,
  setDefaultDeliveryAddress,
  toOrderDeliverySnapshot,
} from "@/lib/deliveryAddresses";
import { isSellerAccount } from "@/lib/accountType";
import { canPlaceOrders, getOrderBlockReason } from "@/lib/profile";
import type { UserProfile } from "@/lib/auth";
import {
  ApiError,
  apiRequest,
  newIdempotencyKey,
} from "@/lib/api";
import { CourierLocationFields } from "@/components/delivery/CourierLocationFields";
import Link from "next/link";
import { PhoneVerification } from "@/components/checkout/PhoneVerification";
import {
  guestErrorMessage,
  normalizeBdPhone,
  placeGuestOrder,
  type GuestSessionInfo,
} from "@/lib/guestCheckout";
import { saveGuestAddress, saveGuestOrder, useGuestAddress } from "@/lib/guestStore";
import {
  CourierLocation,
  CourierAvailability,
  CourierQuote,
  emptyCourierLocation,
  fetchCourierAvailability,
  fetchCourierQuote,
  orderingBlockedMessage,
} from "@/lib/courier";

type AddressMode = "store" | "saved" | "custom";

const inputClass =
  "w-full rounded-xl border-[1.5px] border-[#D1D5DB] bg-white px-4 py-2.5 text-[15px] text-foreground placeholder:text-muted/80 transition-colors focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/20 disabled:bg-surface disabled:text-muted";

export function CheckoutForm({
  profile,
}: {
  /**
   * Signed-in buyer, or null for a guest (no-account) buyer. The page only
   * passes null when the API has guest checkout switched on.
   */
  profile: UserProfile | null;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dataParam = searchParams.get("data");
  const isGuest = !profile;

  const parsed = useMemo(() => {
    if (!dataParam) return null;
    try {
      return JSON.parse(decodeURIComponent(dataParam));
    } catch {
      return null;
    }
  }, [dataParam]);

  const [form, setForm] = useState({
    full_name: profile?.full_name ?? "",
    phone: profile?.phone ?? "",
    email: profile?.email ?? "",
  });
  // Guests have no profile or saved addresses: they always type a new address.
  const [addressMode, setAddressMode] = useState<AddressMode>(
    isGuest ? "custom" : "store"
  );
  const [savedAddresses, setSavedAddresses] = useState<DeliveryAddress[]>([]);
  const [addressesLoading, setAddressesLoading] = useState(!isGuest);
  const [guestSession, setGuestSession] = useState<GuestSessionInfo | null>(null);
  const [selectedSavedId, setSelectedSavedId] = useState<string | null>(null);
  const [customForm, setCustomForm] = useState<AddressFormValues>(
    emptyAddressForm()
  );
  const [saveCustomAddress, setSaveCustomAddress] = useState(true);
  const [setCustomAsDefault, setSetCustomAsDefault] = useState(false);
  const [defaultDeliveryAddressId, setDefaultDeliveryAddressId] = useState<
    string | null
  >(profile?.default_delivery_address_id ?? null);
  const [submitting, setSubmitting] = useState(false);
  const orderKeyRef = useRef<{ body: string; key: string } | null>(null);
  const savedCustomRef = useRef<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const orderBlockReason = profile ? getOrderBlockReason(profile) : null;
  // General users have no store: their profile address is just "প্রোফাইল".
  const storeWord = profile && isSellerAccount(profile.store_type) ? "দোকানের" : "প্রোফাইলের";

  const guestPhone = normalizeBdPhone(form.phone);
  const guestVerified = Boolean(
    isGuest && guestSession && guestPhone && normalizeBdPhone(guestSession.phone) === guestPhone
  );

  // Guest: prefill once from the last order placed on this device. The saved
  // address is only readable on the client, so this runs on the first client
  // render after hydration (state adjusted during render, not in an effect).
  const lastGuestAddress = useGuestAddress();
  const [guestPrefilled, setGuestPrefilled] = useState(false);
  if (isGuest && lastGuestAddress && !guestPrefilled) {
    const last = lastGuestAddress;
    setGuestPrefilled(true);
    setForm((prev) => ({
      full_name: prev.full_name || last.full_name,
      phone: prev.phone || last.phone,
      email: prev.email || last.email,
    }));
    setCustomForm((prev) =>
      prev.district || prev.address
        ? prev
        : { ...prev, district: last.district, upazila: last.upazila, address: last.address }
    );
  }

  useEffect(() => {
    if (!profile?.id) return;
    let cancelled = false;

    const load = async () => {
      setAddressesLoading(true);
      try {
        const rows = await listDeliveryAddresses(profile.id);
        if (cancelled) return;
        setSavedAddresses(rows);

        const defaultId = profile.default_delivery_address_id ?? null;
        setDefaultDeliveryAddressId(defaultId);

        if (defaultId) {
          const match = rows.find((a) => a.id === defaultId);
          if (match) {
            setAddressMode("saved");
            setSelectedSavedId(defaultId);
          }
        } else if (!profile.district || !profile.address) {
          if (rows.length > 0) {
            setAddressMode("saved");
            setSelectedSavedId(rows[0].id);
          } else {
            setAddressMode("custom");
          }
        }
      } finally {
        if (!cancelled) setAddressesLoading(false);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [profile]);

  const lineItems = useMemo(() => {
    if (!parsed) return [];
    const items: Array<{
      variant_id: string;
      size_id: string;
      quantity: number;
      product_name_snapshot: string;
      price_snapshot: number;
    }> = [];
    const { selectedQty, variants, sizes, product } = parsed;
    for (const variant of variants ?? []) {
      for (const size of sizes?.filter(
        (s: { variant_id: string }) => s.variant_id === variant.id
      ) ?? []) {
        const qty = selectedQty?.[variant.id]?.[size.id] ?? 0;
        if (qty > 0) {
          items.push({
            variant_id: variant.id,
            size_id: size.id,
            quantity: qty,
            product_name_snapshot: product.name,
            price_snapshot: Number(product.price),
          });
        }
      }
    }
    return items;
  }, [parsed]);

  const total = lineItems.reduce(
    (sum, i) => sum + i.quantity * i.price_snapshot,
    0
  );

  // Meta Pixel: once per visit to checkout.
  const checkoutTrackedRef = useRef(false);
  useEffect(() => {
    if (checkoutTrackedRef.current || !lineItems.length) return;
    checkoutTrackedRef.current = true;
    trackPixel("InitiateCheckout", {
      content_type: "product",
      content_ids: [parsed.product.id],
      num_items: lineItems.reduce((s, i) => s + i.quantity, 0),
      value: total,
      currency: "BDT",
    });
  }, [parsed, lineItems, total]);

  // --- Pathao courier: required for every order while the API has it switched on ---
  const [courierAvailability, setCourierAvailability] = useState<CourierAvailability | null>(null);
  /** False until the availability check has finished (successfully or not). */
  const [courierChecked, setCourierChecked] = useState(false);
  const courierEnabled = Boolean(courierAvailability?.available);
  /** Seller's Pathao delivery isn't ready: this product cannot be ordered yet. */
  const orderingBlocked = orderingBlockedMessage(courierAvailability);
  const [courierLocation, setCourierLocation] = useState<CourierLocation>(emptyCourierLocation());
  const [quoteResult, setQuoteResult] = useState<{ key: string; quote: CourierQuote } | null>(null);
  const [quoteNonce, setQuoteNonce] = useState(0);
  const totalQuantity = lineItems.reduce((s, i) => s + i.quantity, 0);
  const productId: string | undefined = parsed?.product?.id;
  const { city_id: qCity, zone_id: qZone, area_id: qArea } = courierLocation;

  useEffect(() => {
    if (!productId) return;
    void fetchCourierAvailability(productId).then((a) => {
      setCourierAvailability(a);
      setCourierChecked(true);
    });
  }, [productId]);

  // A quote is tied to the exact inputs it was computed for; stale results are ignored.
  const quoteKey =
    courierEnabled && productId && totalQuantity && qCity && qZone
      ? `${productId}|${totalQuantity}|${qCity}|${qZone}|${qArea ?? ""}|${quoteNonce}`
      : null;

  useEffect(() => {
    if (!quoteKey || !productId || !qCity || !qZone) return;
    let cancelled = false;
    fetchCourierQuote({
      product_id: productId,
      quantity: totalQuantity,
      city_id: qCity,
      zone_id: qZone,
      area_id: qArea,
    })
      .then((quote) => {
        if (!cancelled) setQuoteResult({ key: quoteKey, quote });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setQuoteResult({
          key: quoteKey,
          quote: {
            available: false,
            reason: "error",
            message: err instanceof Error ? err.message : "ডেলিভারি চার্জ হিসাব করা যায়নি।",
          },
        });
      });
    return () => {
      cancelled = true;
    };
  }, [quoteKey, productId, totalQuantity, qCity, qZone, qArea]);

  const courierQuote = quoteResult && quoteResult.key === quoteKey ? quoteResult.quote : null;
  const quoting = quoteKey !== null && courierQuote === null;

  const courierFee = courierQuote?.available ? courierQuote.delivery_fee : 0;
  // No home delivery to the chosen area, etc.: the buyer must pick another area (no manual fallback).
  const courierUnavailableForArea =
    courierQuote !== null && !courierQuote.available && courierQuote.reason !== "error";
  const useCourier = courierEnabled;

  const storeSnapshot = useMemo(() => {
    if (!profile?.district || !profile?.address) return null;
    return toOrderDeliverySnapshot({
      district: profile.district ?? "",
      upazila: profile.upazila,
      address: profile.address ?? "",
    });
  }, [profile?.district, profile?.upazila, profile?.address]);

  const resolveDeliverySnapshot = (): {
    city: string;
    delivery_address: string;
  } | null => {
    if (addressMode === "store") return storeSnapshot;
    if (addressMode === "saved") {
      const selected = savedAddresses.find((a) => a.id === selectedSavedId);
      if (!selected) return null;
      return toOrderDeliverySnapshot(selected);
    }
    if (!customForm.district.trim() || !customForm.address.trim()) return null;
    return toOrderDeliverySnapshot(customForm);
  };

  if (!parsed) {
    return (
      <Card>
        <p className="font-semibold">চেকআউটের তথ্য পাওয়া যায়নি। অনুগ্রহ করে পণ্যের পেজ থেকে শুরু করুন।</p>
        <Button href="/products" className="mt-4">
          পণ্য দেখুন
        </Button>
      </Card>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (profile && !canPlaceOrders(profile)) {
      setFormError(
        orderBlockReason ?? "এই অ্যাকাউন্ট দিয়ে অর্ডার করা যাবে না।"
      );
      return;
    }
    if (!lineItems.length) {
      setFormError("আগে পণ্যের পরিমাণ বাছাই করুন।");
      return;
    }
    if (!courierChecked) {
      setFormError("ডেলিভারির তথ্য লোড হচ্ছে, একটু অপেক্ষা করুন।");
      return;
    }
    if (!courierAvailability) {
      setFormError("ডেলিভারির তথ্য লোড করা যায়নি। পেজটি রিফ্রেশ করে আবার চেষ্টা করুন।");
      return;
    }
    if (orderingBlocked) {
      setFormError(orderingBlocked);
      return;
    }
    if (!form.full_name.trim() || !form.phone.trim()) {
      setFormError("নাম ও মোবাইল নম্বর দিতে হবে।");
      return;
    }
    if (isGuest) {
      if (!guestVerified) {
        setFormError("অর্ডার করতে আগে মোবাইল নম্বর যাচাই করুন।");
        return;
      }
      if (!customForm.district.trim() || !customForm.upazila.trim() || !customForm.address.trim()) {
        setFormError("জেলা, উপজেলা ও পূর্ণ ঠিকানা দিতে হবে।");
        return;
      }
    }

    const delivery = resolveDeliverySnapshot();
    if (!delivery) {
      setFormError(
        addressMode === "custom"
          ? "জেলা ও ঠিকানা দিতে হবে।"
          : "একটি সঠিক ডেলিভারি ঠিকানা বাছাই করুন।"
      );
      return;
    }

    let courierDelivery:
      | { method: "pathao"; city_id: number; zone_id: number; area_id: number | null; expected_fee: number }
      | undefined;
    if (useCourier) {
      if (!courierLocation.city_id || !courierLocation.zone_id) {
        setFormError("হোম ডেলিভারির জন্য শহর ও জোন বাছাই করুন।");
        return;
      }
      if (!courierQuote?.available) {
        if (courierUnavailableForArea && courierQuote && !courierQuote.available) {
          setFormError(courierQuote.message);
          return;
        }
        setFormError(
          quoting ? "ডেলিভারি চার্জ হিসাব হচ্ছে, একটু অপেক্ষা করুন।" : "ডেলিভারি চার্জ পাওয়া যায়নি। আবার চেষ্টা করুন।"
        );
        if (!quoting) setQuoteNonce((n) => n + 1);
        return;
      }
      courierDelivery = {
        method: "pathao",
        city_id: courierLocation.city_id,
        zone_id: courierLocation.zone_id,
        area_id: courierLocation.area_id,
        expected_fee: courierQuote.delivery_fee,
      };
    }

    // Item value only; the delivery charge goes to the courier.
    const trackPurchase = (orderId?: string) =>
      trackPixel(
        "Purchase",
        {
          content_type: "product",
          content_ids: [parsed.product.id],
          num_items: totalQuantity,
          value: total,
          currency: "BDT",
        },
        orderId
      );

    setSubmitting(true);
    try {
      const orderItems = lineItems.map((i) => ({
        variant_id: i.variant_id,
        size_id: i.size_id,
        quantity: i.quantity,
      }));

      if (!profile) {
        const guestBody = {
          full_name: form.full_name.trim(),
          email: form.email.trim() || null,
          city: delivery.city,
          address: delivery.delivery_address,
          product_id: parsed.product.id,
          items: orderItems,
          ...(courierDelivery ? { delivery: courierDelivery } : {}),
        };
        const guestBodyKey = JSON.stringify(guestBody);
        if (orderKeyRef.current?.body !== guestBodyKey) {
          orderKeyRef.current = { body: guestBodyKey, key: newIdempotencyKey() };
        }
        const res = await placeGuestOrder(guestBody, orderKeyRef.current.key);
        const phone = guestPhone ?? form.phone.trim();
        saveGuestAddress({
          full_name: guestBody.full_name,
          phone,
          email: form.email.trim(),
          district: customForm.district,
          upazila: customForm.upazila,
          address: customForm.address,
        });
        saveGuestOrder({
          orderId: res.orderId,
          placedAt: new Date().toISOString(),
          productId: parsed.product.id,
          productName: parsed.product.name,
          imageUrl: parsed.product.image ?? null,
          totalQty: totalQuantity,
          itemsTotal: total,
          deliveryFee: res.delivery?.delivery_fee ?? null,
          status: "pending",
          address: {
            full_name: guestBody.full_name,
            phone,
            district: customForm.district,
            upazila: customForm.upazila,
            address: customForm.address,
          },
        });
        trackPurchase(res.orderId);
        router.push(`/my-orders/${res.orderId}?new=1`);
        return;
      }

      // Save a new address once, even if the order request is retried.
      const customKey = JSON.stringify(customForm);
      if (
        addressMode === "custom" &&
        saveCustomAddress &&
        savedCustomRef.current !== customKey
      ) {
        const created = await createDeliveryAddress(profile.id, customForm);
        savedCustomRef.current = customKey;
        setSavedAddresses((prev) => [created, ...prev]);
        if (setCustomAsDefault) {
          await setDefaultDeliveryAddress(profile.id, created.id);
          setDefaultDeliveryAddressId(created.id);
        }
      }

      const orderBody = {
        full_name: form.full_name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || null,
        city: delivery.city,
        address: delivery.delivery_address,
        product_id: parsed.product.id,
        items: orderItems,
        ...(courierDelivery ? { delivery: courierDelivery } : {}),
      };
      // Reuse the key while the order is unchanged: pressing "order" again after a
      // timeout replays the first result instead of placing a second order.
      const bodyKey = JSON.stringify(orderBody);
      if (orderKeyRef.current?.body !== bodyKey) {
        orderKeyRef.current = { body: bodyKey, key: newIdempotencyKey() };
      }
      const res = await apiRequest<{ orderId?: string }>("/orders", {
        method: "POST",
        auth: true,
        idempotencyKey: orderKeyRef.current.key,
        body: orderBody,
      });
      trackPurchase(res.orderId);
      router.push(`/orders/${res.orderId}`);
    } catch (err: unknown) {
      // Fee changed between quote and order: refresh the quote so the buyer sees the new total.
      if (err instanceof ApiError && err.code === "DELIVERY_FEE_CHANGED") {
        setQuoteNonce((n) => n + 1);
      }
      if (isGuest && err instanceof ApiError && err.code === "GUEST_SESSION_INVALID") {
        setGuestSession(null);
      }
      setFormError(
        isGuest
          ? guestErrorMessage(err, "অর্ডার করা যায়নি। আবার চেষ্টা করুন।")
          : err instanceof Error
            ? err.message
            : "অর্ডার করা যায়নি। আবার চেষ্টা করুন।"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const chipClass = (mode: AddressMode) =>
    `flex-1 rounded-xl border-2 px-3 py-2.5 text-sm font-bold transition-colors ${
      addressMode === mode
        ? "border-primary bg-primary-soft text-foreground"
        : "border-border bg-white text-muted hover:border-primary/60"
    }`;

  return (
    <div>
      <PageHeader
        title="চেকআউট"
        description={
          isGuest
            ? "অ্যাকাউন্ট ছাড়াই অর্ডার করুন — মোবাইল নম্বর যাচাই করলেই হবে"
            : "আপনার অর্ডার কনফার্ম করুন"
        }
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {isGuest && (
              <p className="rounded-xl bg-primary-soft px-4 py-3 text-sm leading-relaxed text-[#3A2410]">
                অ্যাকাউন্ট ছাড়াই অর্ডার করতে পারবেন। আগে থেকে অ্যাকাউন্ট থাকলে{" "}
                <Link
                  href={`/sign-in?next=${encodeURIComponent(`/checkout?data=${encodeURIComponent(dataParam ?? "")}`)}`}
                  className="font-bold text-primary-strong underline"
                >
                  সাইন ইন করুন
                </Link>
                ।
              </p>
            )}
            <h3 className="text-lg font-extrabold">যোগাযোগ</h3>
            {(["full_name", "phone"] as const).map((key) => (
              <input
                key={key}
                required
                placeholder={
                  key === "full_name" ? "পুরো নাম *" : "মোবাইল নম্বর * (01XXXXXXXXX)"
                }
                value={form[key]}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, [key]: e.target.value }))
                }
                type={key === "phone" ? "tel" : "text"}
                autoComplete={key === "full_name" ? "name" : "tel"}
                // A guest's verified number can only be changed via "নম্বর পরিবর্তন".
                readOnly={key === "phone" && guestVerified}
                className={inputClass}
              />
            ))}

            {isGuest && (
              <PhoneVerification
                phone={form.phone}
                onPhoneChange={(phone) => setForm((prev) => ({ ...prev, phone }))}
                onSessionChange={setGuestSession}
              />
            )}

            <h3 className="text-lg font-extrabold">ডেলিভারি ঠিকানা</h3>
            {!isGuest && (
              <div className="flex gap-2">
                {(
                  [
                    ["store", storeWord + " ঠিকানা"],
                    ["saved", "সেভ করা"],
                    ["custom", "নতুন"],
                  ] as const
                ).map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setAddressMode(mode)}
                    className={chipClass(mode)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}

            {addressMode === "store" && (
              <div className="rounded-2xl border border-border bg-surface p-4">
                {storeSnapshot ? (
                  <>
                    <p className="font-bold">{storeWord} ঠিকানায় ডেলিভারি</p>
                    <p className="mt-1 text-sm text-muted">
                      {formatDeliveryAddressLine({
                        district: profile?.district,
                        upazila: profile?.upazila,
                        address: profile?.address,
                      })}
                    </p>
                  </>
                ) : (
                  <p className="text-sm text-muted">
                    আপনার {storeWord} ঠিকানা অসম্পূর্ণ। সেভ করা বা নতুন ঠিকানা ব্যবহার করুন।
                  </p>
                )}
              </div>
            )}

            {addressMode === "saved" && (
              <div className="flex flex-col gap-3">
                {addressesLoading ? (
                  <div className="h-20 animate-pulse rounded-xl bg-surface" />
                ) : savedAddresses.length === 0 ? (
                  <div className="rounded-2xl border border-border p-4">
                    <p className="text-sm text-muted">এখনো কোনো ডেলিভারি ঠিকানা সেভ করা নেই।</p>
                    <button
                      type="button"
                      onClick={() => setAddressMode("custom")}
                      className="mt-2 text-sm font-semibold text-primary-strong hover:underline"
                    >
                      নতুন ঠিকানা দিন
                    </button>
                  </div>
                ) : (
                  savedAddresses.map((addr) => {
                    const selected = selectedSavedId === addr.id;
                    return (
                      <button
                        key={addr.id}
                        type="button"
                        onClick={() => setSelectedSavedId(addr.id)}
                        className={`w-full rounded-2xl border-2 p-4 text-left transition-colors ${
                          selected
                            ? "border-primary bg-primary-soft"
                            : "border-border bg-white hover:border-primary/50"
                        }`}
                      >
                        <p className="font-semibold text-foreground">
                          {addr.label?.trim() || "সেভ করা ঠিকানা"}
                        </p>
                        <p className="mt-1 text-sm text-muted">
                          {formatDeliveryAddressLine(addr)}
                        </p>
                      </button>
                    );
                  })
                )}
              </div>
            )}

            {addressMode === "custom" && (
              <div className="rounded-2xl border border-border p-4">
                <p className="font-bold">ডেলিভারি ঠিকানা</p>
                <div className="mt-3">
                  <DeliveryAddressFormFields
                    values={customForm}
                    onChange={setCustomForm}
                    showLabel={!isGuest}
                  />
                </div>
                {isGuest ? (
                  <p className="mt-3 text-xs text-muted">
                    ঠিকানাটি এই ডিভাইসে সেভ থাকবে, পরের অর্ডারে আবার লিখতে হবে না।
                  </p>
                ) : (
                  <>
                    <label className="mt-4 flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={saveCustomAddress}
                        onChange={(e) =>
                          setSaveCustomAddress(e.target.checked)
                        }
                        className="h-4 w-4 rounded border-border text-primary-strong focus:ring-primary/20"
                      />
                      <span className="text-sm text-foreground">
                        পরের বার ব্যবহারের জন্য ঠিকানাটি সেভ করুন
                      </span>
                    </label>
                    {saveCustomAddress && (
                      <label className="mt-3 flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={setCustomAsDefault}
                          onChange={(e) =>
                            setSetCustomAsDefault(e.target.checked)
                          }
                          className="h-4 w-4 rounded border-border text-primary-strong focus:ring-primary/20"
                        />
                        <span className="text-sm text-foreground">
                          এটি আমার ডিফল্ট ঠিকানা করুন
                        </span>
                      </label>
                    )}
                  </>
                )}
              </div>
            )}

            {courierEnabled && (
              <div className="rounded-2xl border border-border p-4">
                <p className="font-bold">হোম ডেলিভারি (Pathao)</p>
                <p className="mt-1 text-sm text-muted">
                  ডেলিভারি চার্জ জানতে আপনার শহর, জোন ও এরিয়া বাছাই করুন। মূল্য পণ্য হাতে পেয়ে পরিশোধ করবেন।
                </p>
                <div className="mt-3">
                  <CourierLocationFields value={courierLocation} onChange={setCourierLocation} />
                </div>
                {quoting && <p className="mt-3 text-sm text-muted">ডেলিভারি চার্জ হিসাব হচ্ছে…</p>}
                {!quoting && courierQuote?.available && (
                  <p className="mt-3 text-sm font-semibold">
                    ডেলিভারি চার্জ: ৳{courierQuote.delivery_fee.toLocaleString("bn-BD")}
                  </p>
                )}
                {!quoting && courierQuote && !courierQuote.available && (
                  <p className="mt-3 text-sm text-[#8A4B00]">
                    {courierQuote.message}
                  </p>
                )}
              </div>
            )}

            {orderingBlocked && (
              <p role="status" className="rounded-xl bg-[#FFF1D6] px-4 py-3 text-sm font-semibold text-[#8A4B00]">
                {orderingBlocked}
              </p>
            )}

            {formError && (
              <p role="alert" className="rounded-xl bg-[#FEECEC] px-4 py-3 text-sm font-semibold text-[#B42318]">
                {formError}
              </p>
            )}

            {isGuest && !guestVerified && (
              <p className="text-sm text-muted">অর্ডার করতে আগে মোবাইল নম্বর যাচাই করুন।</p>
            )}
            <Button
              type="submit"
              disabled={submitting || (isGuest && !guestVerified) || Boolean(orderingBlocked)}
              size="lg"
              className="w-full"
            >
              {submitting
                ? "অর্ডার হচ্ছে…"
                : "অর্ডার কনফার্ম করুন"}
            </Button>
          </form>
        </Card>

        <Card>
          <h3 className="text-lg font-extrabold">অর্ডারের সারসংক্ষেপ</h3>
          <p className="mt-2 font-semibold">{parsed.product.name}</p>
          <div className="mt-4 flex flex-col gap-2 text-sm">
            {lineItems.map((item, i) => (
              <div key={i} className="flex justify-between">
                <span>
                  {item.product_name_snapshot} × {item.quantity}
                </span>
                <span>
                  ৳{(item.price_snapshot * item.quantity).toLocaleString("bn-BD")}
                </span>
              </div>
            ))}
          </div>
          {useCourier && (
            <div className="mt-4 flex justify-between text-sm">
              <span>ডেলিভারি চার্জ</span>
              <span>
                {courierQuote?.available
                  ? `৳${courierFee.toLocaleString("bn-BD")}`
                  : "এলাকা বাছাই করুন"}
              </span>
            </div>
          )}
          <div className="mt-4 flex items-baseline justify-between border-t border-border pt-4">
            <span className="font-bold">মোট</span>
            <span className="text-2xl font-extrabold">
              ৳{(total + (useCourier ? courierFee : 0)).toLocaleString("bn-BD")}
            </span>
          </div>
          <p className="mt-1 text-xs text-muted">
            {useCourier ? "দাম সার্ভিস চার্জসহ · ক্যাশ অন ডেলিভারি" : "দাম সার্ভিস চার্জসহ"}
          </p>
        </Card>
      </div>
    </div>
  );
}
