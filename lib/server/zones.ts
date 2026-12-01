import "server-only";

// ZIP → county → zone (brief §6 zones table). Server-side: the quiz asks /api/zone-check,
// which answers only in-area or not; the zone itself never goes to the browser.

// EXCLUDED_ZIPS are out of area here too. EXTRA_ZIPS have no county, so they can't be zoned:
// add a ZIP to its county's list in that file instead.
import { EXCLUDED_ZIPS, SERVICE_ZIPS_BY_COUNTY } from "@/lib/get-a-quote/service-area-zips";

export type Zone = 1 | 2 | 3;

const ZONE_BY_COUNTY: Record<string, Zone> = {
  "Miami-Dade": 1,
  Broward: 1,
  "Palm Beach": 2,
  Martin: 3,
  "St. Lucie": 3,
  Okeechobee: 3,
};

const COUNTY_BY_ZIP = new Map<string, string>();
for (const [county, zips] of Object.entries(SERVICE_ZIPS_BY_COUNTY)) {
  for (const zip of zips) if (!EXCLUDED_ZIPS.includes(zip)) COUNTY_BY_ZIP.set(zip, county);
}

export interface ZoneLookup {
  /** null = out of area (bucket D). */
  zone: Zone | null;
  county: string | null;
}

export function lookupZone(zip: string | undefined): ZoneLookup {
  const county = zip ? COUNTY_BY_ZIP.get(zip.trim()) ?? null : null;
  return { county, zone: county ? ZONE_BY_COUNTY[county] ?? null : null };
}

/** First 5-digit ZIP in free text such as "Coral Gables 33134". */
export function zipIn(text: string | undefined): string | undefined {
  return text?.match(/\b(\d{5})\b/)?.[1];
}
