import { NextResponse } from "next/server";
import { ZIP_RE } from "@/lib/form-validation";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { lookupZone } from "@/lib/server/zones";

// Homeowner Quiz Q1 (brief §4): is this ZIP in the install area? Answers only true/false —
// the zone and its minimum stay server-side (brief §6).

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!rateLimit(`zone:${clientIp(req)}`, 30, 10 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many requests — please wait a few minutes." }, { status: 429 });
  }
  const zip = new URL(req.url).searchParams.get("zip")?.trim() ?? "";
  if (!ZIP_RE.test(zip)) return NextResponse.json({ error: "Please enter a 5-digit ZIP code." }, { status: 400 });
  return NextResponse.json({ inArea: lookupZone(zip).zone !== null }, { headers: { "Cache-Control": "no-store" } });
}
