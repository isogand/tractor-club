import { provinces } from "./iran";

export interface Geocoded {
  province: string;
  city: string;
  /** neighbourhood + street, without the house number (the person types plaque and unit) */
  street: string;
  postalCode: string;
}

const norm = (s: string) => s.replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/\u200c/g, " ").trim();

/** "استان آذربایجان شرقی" / "East Azerbaijan Province" -> the exact name from our list (or ""). */
function matchProvince(state: string | undefined): string {
  if (!state) return "";
  const s = norm(state).replace(/^استان\s+/, "");
  return provinces.find((p) => norm(p) === s) ?? provinces.find((p) => s.includes(norm(p)) || norm(p).includes(s)) ?? "";
}

interface NominatimAddress {
  state?: string; city?: string; town?: string; village?: string; county?: string; municipality?: string;
  city_district?: string; suburb?: string; neighbourhood?: string; quarter?: string;
  road?: string; pedestrian?: string; residential?: string; postcode?: string;
}

/** Pin -> address, with OpenStreetMap Nominatim (free, no key; keep to one call per move). Returns null when nothing is known there. */
export async function reverseGeocode(lat: number, lng: number, signal?: AbortSignal): Promise<Geocoded | null> {
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&zoom=18&accept-language=fa&lat=${lat}&lon=${lng}`;
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error("geocoding failed");
  const data = (await response.json()) as { address?: NominatimAddress; error?: string };
  const a = data.address;
  if (!a) return null;

  const city = a.city ?? a.town ?? a.village ?? a.county ?? a.municipality ?? "";
  const area = a.neighbourhood ?? a.suburb ?? a.quarter ?? a.city_district ?? "";
  const road = a.road ?? a.pedestrian ?? a.residential ?? "";
  const postal = (a.postcode ?? "").replace(/\D/g, "");

  return {
    province: matchProvince(a.state),
    city: city.replace(/^شهرستان\s+/, ""),
    street: [area, road].filter(Boolean).join("، "),
    postalCode: postal.length === 10 ? postal : "",
  };
}