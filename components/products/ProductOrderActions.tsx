"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { findOrCreateChatRoom } from "@/lib/chat";
import { canChat } from "@/lib/accountStatus";
import { appPrice } from "@/lib/labels";
import { trackPixel } from "@/lib/metaPixel";
import {
  canPlaceOrders,
  getOrderBlockReason,
  type UserProfile,
} from "@/lib/profile";
import type { ProductVariantOption } from "@/lib/products";

type ProductSize = {
  id: string;
  size: string;
  stock: number;
  variant_id: string;
};

type ProductVariant = {
  id: string;
  color: string;
};

type ProductOrderActionsProps = {
  product: {
    id: string;
    name: string;
    price: string;
    moq: number;
    seller_id: string;
    product_images: { image_url: string; is_main: boolean }[];
  };
  /** Variants + sizes from the product API response. */
  productVariants: ProductVariantOption[];
  userId: string | null;
  buyerProfile: Pick<UserProfile, "store_type" | "status"> | null;
  /** Set when the product cannot be ordered yet (seller's Pathao delivery not ready). */
  orderingBlocked?: string | null;
  /** Signed-out visitors may order as guests (SMS-verified phone). */
  guestCheckoutEnabled?: boolean;
};

/** The app's size stepper: a rounded pill with grey − / + buttons and a number field. */
function QuantityStepper({
  value,
  max,
  onChange,
  disabled,
  label,
}: {
  value: number;
  max: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  label: string;
}) {
  // While the user is typing we show exactly what they typed (including an empty box);
  // outside of editing the box mirrors `value`.
  const [draft, setDraft] = useState<string | null>(null);

  const btn =
    "grid h-[30px] w-[35px] place-items-center rounded-full bg-[#f1f1f1] text-xl leading-none text-[#111827] transition-colors hover:bg-[#e5e5e5] disabled:cursor-not-allowed disabled:opacity-35";

  const step = (delta: number) => {
    setDraft(null);
    onChange(Math.max(0, Math.min(max, value + delta)));
  };

  const handleType = (raw: string) => {
    // Accept Bangla digits too (copy/paste or a Bangla keyboard), then keep digits only.
    const ascii = raw.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)));
    const digits = ascii.replace(/\D/g, "").slice(0, 7);
    if (digits === "") {
      setDraft("");
      onChange(0);
      return;
    }
    const n = Math.min(max, parseInt(digits, 10));
    setDraft(String(n)); // strips leading zeros and caps at the available stock
    onChange(n);
  };

  return (
    <div className="flex shrink-0 items-center rounded-full border border-[#cccccc] bg-white px-[5px] py-[3px] focus-within:border-primary">
      <button type="button" onClick={() => step(-1)} disabled={disabled || value <= 0} className={btn} aria-label={`Decrease ${label}`}>
        -
      </button>
      <input
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        autoComplete="off"
        value={draft ?? String(value)}
        disabled={disabled}
        onFocus={(e) => e.currentTarget.select()}
        onChange={(e) => handleType(e.target.value)}
        onBlur={() => setDraft(null)}
        className="h-[30px] w-[60px] bg-transparent text-center text-sm text-black focus:outline-none disabled:opacity-50"
        aria-label={`${label} quantity`}
      />
      <button type="button" onClick={() => step(1)} disabled={disabled || value >= max} className={btn} aria-label={`Increase ${label}`}>
        +
      </button>
    </div>
  );
}

export function ProductOrderActions({
  product,
  productVariants,
  userId,
  buyerProfile,
  guestCheckoutEnabled = false,
  orderingBlocked = null,
}: ProductOrderActionsProps) {
  const router = useRouter();
  const variants: ProductVariant[] = useMemo(
    () => productVariants.map((v) => ({ id: v.id, color: v.color })),
    [productVariants]
  );
  const sizes: ProductSize[] = useMemo(
    () =>
      productVariants.flatMap((v) =>
        (v.product_sizes ?? []).map((s) => ({
          id: s.id,
          size: s.size ?? s.sizes?.label ?? "",
          stock: s.stock ?? 0,
          variant_id: v.id,
        }))
      ),
    [productVariants]
  );
  const [qty, setQty] = useState<Record<string, Record<string, number>>>({});
  const [activeVariantIndex, setActiveVariantIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  /** Message shown by the action bar after a tap that can't go ahead (the app shows an alert). */
  const [notice, setNotice] = useState<string | null>(null);

  const setQuantity = (variantId: string, sizeId: string, value: number) => {
    const size = sizes.find((s) => s.id === sizeId);
    const safe = Math.max(0, Math.min(size?.stock ?? 0, value));
    setNotice(null);
    setQty((prev) => ({
      ...prev,
      [variantId]: { ...prev[variantId], [sizeId]: safe },
    }));
  };

  const activeVariant = variants[activeVariantIndex];
  const activeSizes = activeVariant
    ? sizes.filter((s) => s.variant_id === activeVariant.id)
    : [];

  const totalQty = useMemo(
    () =>
      Object.values(qty).reduce(
        (acc, variantSizes) =>
          acc + Object.values(variantSizes).reduce((sum, q) => sum + q, 0),
        0
      ),
    [qty]
  );

  const estimatedTotal = totalQty * Number(product.price);
  const meetsMoq = totalQty >= product.moq;
  const canOrderSignedIn = canPlaceOrders(buyerProfile);
  const isFrozen = Boolean(userId) && !canOrderSignedIn;
  const isOwnProduct = Boolean(userId) && userId === product.seller_id;
  const orderBlockReason = userId ? getOrderBlockReason(buyerProfile) : null;
  const signInToOrder = !userId && !guestCheckoutEnabled;

  const handleOrder = () => {
    if (orderingBlocked) {
      setNotice(orderingBlocked);
      return;
    }
    if (signInToOrder) {
      router.push(`/sign-in?next=${encodeURIComponent(`/products/${product.id}`)}`);
      return;
    }
    if (isFrozen) {
      setNotice(orderBlockReason ?? "আপনার অ্যাকাউন্ট স্থগিত থাকায় অর্ডার করা যাবে না।");
      return;
    }
    if (variants.length === 0) {
      setNotice("এই পণ্যের সাইজ দেওয়া নেই। বিস্তারিত জানতে সেলারকে মেসেজ দিন।");
      return;
    }
    if (totalQty === 0) {
      setNotice("অন্তত একটি আইটেম সিলেক্ট করুন।");
      return;
    }
    if (!meetsMoq) {
      setNotice(`ন্যূনতম অর্ডার পূরণ হয়নি — অন্তত ${product.moq} পিস নিতে হবে।`);
      return;
    }

    const payload = {
      product: {
        id: product.id,
        name: product.name,
        price: product.price,
        image:
          product.product_images.find((i) => i.is_main)?.image_url ??
          product.product_images[0]?.image_url ??
          null,
      },
      selectedQty: qty,
      variants,
      sizes,
    };
    router.push(
      `/checkout?data=${encodeURIComponent(JSON.stringify(payload))}`
    );
  };

  const handleMessage = async () => {
    if (!userId) {
      router.push(`/sign-in?next=${encodeURIComponent(`/products/${product.id}`)}`);
      return;
    }
    if (!canChat(buyerProfile?.status)) {
      setNotice("আপনার অ্যাকাউন্ট স্থগিত থাকায় মেসেজ করা যাবে না।");
      return;
    }
    setLoading(true);
    const mainImg =
      product.product_images.find((i) => i.is_main)?.image_url ?? null;
    const result = await findOrCreateChatRoom(product.seller_id, {
      productId: product.id,
      name: product.name,
      price: product.price,
      moq: product.moq,
      imageUrl: mainImg,
    });
    setLoading(false);
    if ("roomId" in result) {
      trackPixel("Contact", { content_ids: [product.id], content_type: "product" });
      router.push(`/messages/${result.roomId}`);
    } else {
      setNotice(result.error);
    }
  };

  const orderLabel = isFrozen ? "Account Frozen" : orderingBlocked ? "অর্ডার বন্ধ" : "Order Now";
  const orderGreyed = isFrozen || Boolean(orderingBlocked);
  const shortBy = product.moq - totalQty;

  const buttons = (
    <div className="flex items-center justify-between gap-3">
      {!isOwnProduct && (
        <button
          type="button"
          onClick={handleMessage}
          disabled={loading}
          className="h-[46px] flex-1 rounded-full border border-primary bg-white font-semibold text-primary transition-colors hover:bg-primary-soft disabled:opacity-70"
        >
          {loading ? "Opening…" : "Text Seller"}
        </button>
      )}
      <button
        type="button"
        onClick={handleOrder}
        className={`h-[46px] flex-1 rounded-full font-medium text-white transition-colors ${
          orderGreyed ? "bg-[#cccccc]" : "bg-primary hover:bg-primary-dark"
        }`}
      >
        {orderLabel}
      </button>
    </div>
  );

  const noticeLine = notice ?? orderingBlocked ?? (userId ? orderBlockReason : null);

  return (
    <>
      {/* Colours and sizes: the app's white variant section. */}
      <section aria-label="Colors and sizes" className="mb-2.5 bg-white px-[15px] py-2.5 lg:mb-0 lg:rounded-[14px] lg:border lg:border-card-border lg:p-5">
        {variants.length === 0 ? (
          <p className="py-2 text-sm text-[#6b7280]">
            No sizes listed for this product. Message the seller for details.
          </p>
        ) : (
          <>
            <div className="mb-2.5 flex flex-wrap gap-2.5">
              {variants.map((variant, index) => {
                const picked = Object.values(qty[variant.id] ?? {}).reduce((a, b) => a + b, 0);
                const active = index === activeVariantIndex;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setActiveVariantIndex(index)}
                    className={`max-w-full rounded-lg p-2.5 text-sm text-[#111827] ${
                      active ? "border-2 border-[#111827]" : "border border-[#111827]/80"
                    }`}
                  >
                    {variant.color}
                    {picked > 0 && (
                      <span className="ml-1.5 rounded-full bg-primary px-1.5 py-px text-[11px] font-semibold text-white">{picked}</span>
                    )}
                  </button>
                );
              })}
            </div>

            {activeSizes.length === 0 ? (
              <p className="pb-2 text-sm text-[#6b7280]">No sizes for this color.</p>
            ) : (
              activeSizes.map((size) => (
                <div key={size.id} className="mb-2.5 flex w-full flex-wrap items-center justify-between gap-2">
                  <span className="min-w-0 flex-[1_1_40%] text-[15px] text-[#111827]">
                    {size.size} (Stock {size.stock})
                  </span>
                  <QuantityStepper
                    label={size.size}
                    value={qty[activeVariant.id]?.[size.id] ?? 0}
                    max={size.stock}
                    disabled={size.stock <= 0}
                    onChange={(value) => setQuantity(activeVariant.id, size.id, value)}
                  />
                </div>
              ))
            )}

            <div aria-live="polite" className="mt-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-[#f1f1f1] pt-2.5 text-[13px]">
              <span className="text-[#6b7280]">
                Selected {totalQty} pcs · <span className="font-semibold text-[#111827]">{appPrice(estimatedTotal)}</span>
              </span>
              {meetsMoq ? (
                <span className="font-semibold text-teal">MOQ reached</span>
              ) : totalQty > 0 ? (
                <span className="font-semibold text-moq">Add {shortBy} more (MOQ {product.moq})</span>
              ) : (
                <span className="text-[#9CA3AF]">Min. order {product.moq} pieces, all sizes together</span>
              )}
            </div>
          </>
        )}
      </section>

      {/* Desktop: buttons sit under the variants. */}
      <div className="hidden flex-col gap-2 lg:flex">
        {noticeLine && (
          <p role="status" className="rounded-xl bg-[#FFF1D6] px-4 py-2.5 text-sm font-semibold text-[#8A4B00]">
            {noticeLine}
          </p>
        )}
        {buttons}
      </div>

      {/* Phones: the app's action bar, fixed to the bottom of the screen. */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#e5e5e5] bg-white px-[15px] pb-[calc(16px+env(safe-area-inset-bottom))] pt-3 lg:hidden">
        {noticeLine && (
          <p role="status" className="mb-2 text-center text-[13px] font-semibold text-[#8A4B00]">
            {noticeLine}
          </p>
        )}
        {buttons}
      </div>
    </>
  );
}
