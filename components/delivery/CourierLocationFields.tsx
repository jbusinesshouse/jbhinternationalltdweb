"use client";

import { useEffect, useState } from "react";
import {
  CourierArea,
  CourierCity,
  CourierLocation,
  CourierZone,
  fetchCourierAreas,
  fetchCourierCities,
  fetchCourierZones,
} from "@/lib/courier";
import { LoadingBar } from "@/components/ui/LoadingBar";

const selectClass =
  "w-full rounded-xl border-[1.5px] border-[#D1D5DB] bg-white px-4 py-2.5 text-[15px] text-foreground focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/20 disabled:bg-surface disabled:text-muted";

/**
 * Pathao city → zone → area pickers.
 * `mode="delivery"` hides areas without home delivery; `mode="pickup"` hides areas without pickup.
 */
export function CourierLocationFields({
  value,
  onChange,
  mode = "delivery",
  requireArea = false,
}: {
  value: CourierLocation;
  onChange: (next: CourierLocation) => void;
  mode?: "delivery" | "pickup";
  requireArea?: boolean;
}) {
  const [cities, setCities] = useState<CourierCity[]>([]);
  // Lists are stored with the parent id they belong to, so a stale list never shows.
  const [zonesFor, setZonesFor] = useState<{ cityId: number; list: CourierZone[] } | null>(null);
  const [areasFor, setAreasFor] = useState<{ zoneId: number; list: CourierArea[] } | null>(null);
  // Which list failed to load; cleared by choosing again or retrying.
  const [failed, setFailed] = useState<string | null>(null)
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    fetchCourierCities()
      .then((list) => {
        setCities(list)
        setFailed(null)
      })
      .catch(() => setFailed("city"))
  }, [retry])

  useEffect(() => {
    const cityId = value.city_id;
    if (!cityId) return;
    let cancelled = false;
    fetchCourierZones(cityId)
      .then((list) => !cancelled && setZonesFor({ cityId, list }))
      .catch(() => !cancelled && setFailed(`zone:${cityId}`))
    return () => {
      cancelled = true;
    };
  }, [value.city_id, retry])

  useEffect(() => {
    const zoneId = value.zone_id;
    if (!zoneId) return;
    let cancelled = false;
    fetchCourierAreas(zoneId)
      .then((rows) => {
        if (cancelled) return;
        const list = rows.filter((a) => (mode === "pickup" ? a.pickup_available : a.home_delivery_available));
        setAreasFor({ zoneId, list });
      })
      .catch(() => !cancelled && setFailed(`area:${zoneId}`))
    return () => {
      cancelled = true;
    };
  }, [value.zone_id, mode, retry])

  const zones = zonesFor && zonesFor.cityId === value.city_id ? zonesFor.list : [];
  const areas = areasFor && areasFor.zoneId === value.zone_id ? areasFor.list : [];

  const error =
    failed === 'city' && !cities.length
      ? 'শহরের তালিকা লোড করা যায়নি।'
      : value.city_id && failed === `zone:${value.city_id}`
        ? 'জোনের তালিকা লোড করা যায়নি।'
        : value.zone_id && failed === `area:${value.zone_id}`
          ? 'এরিয়ার তালিকা লোড করা যায়নি।'
          : null
  const citiesLoading = !cities.length && failed !== 'city'
  const zonesLoading =
    !!value.city_id && zonesFor?.cityId !== value.city_id && failed !== `zone:${value.city_id}`
  const areasLoading =
    !!value.zone_id && areasFor?.zoneId !== value.zone_id && failed !== `area:${value.zone_id}`
  const tryAgain = () => {
    setFailed(null)
    setRetry((n) => n + 1)
  }
  const num = (v: string) => (v ? Number(v) : null);

  return (
    <div className="flex flex-col gap-3">
      <select
        aria-label="শহর"
        className={selectClass}
        value={value.city_id ?? ""}
        onChange={(e) => onChange({ city_id: num(e.target.value), zone_id: null, area_id: null })}
      >
        <option value="">{citiesLoading ? "শহর লোড হচ্ছে…" : "শহর বাছাই করুন *"}</option>
        {cities.map((c) => (
          <option key={c.city_id} value={c.city_id}>
            {c.city_name}
          </option>
        ))}
      </select>
      {citiesLoading && <LoadingBar />}
      <select
        aria-label="জোন"
        className={selectClass}
        disabled={!value.city_id || zonesLoading}
        value={value.zone_id ?? ""}
        onChange={(e) => onChange({ ...value, zone_id: num(e.target.value), area_id: null })}
      >
        <option value="">{zonesLoading ? "জোন লোড হচ্ছে…" : "জোন / থানা বাছাই করুন *"}</option>
        {zones.map((z) => (
          <option key={z.zone_id} value={z.zone_id}>
            {z.zone_name}
          </option>
        ))}
      </select>
      {zonesLoading && <LoadingBar />}
      <select
        aria-label="এরিয়া"
        className={selectClass}
        disabled={!value.zone_id || areasLoading}
        value={value.area_id ?? ""}
        onChange={(e) => onChange({ ...value, area_id: num(e.target.value) })}
      >
        <option value="">{areasLoading ? "এরিয়া লোড হচ্ছে…" : requireArea ? "এরিয়া বাছাই করুন *" : "এরিয়া (ঐচ্ছিক)"}</option>
        {areas.map((a) => (
          <option key={a.area_id} value={a.area_id}>
            {a.area_name}
          </option>
        ))}
      </select>
      {areasLoading && <LoadingBar />}
      {error && (
        <p className="text-sm text-[#B42318]">
          {error}{" "}
          <button type="button" onClick={tryAgain} className="font-bold underline">
            আবার চেষ্টা করুন
          </button>
        </p>
      )}
    </div>
  );
}
