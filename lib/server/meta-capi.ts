import "server-only";
import { createHash } from "crypto";
import { serverTrackingEnabled } from "@/lib/tracking-env";

// Server-side Meta Conversions API event for the Qualified lead events (brief §6). The
// browser fires the same event name with the same eventId on the pixel, so Meta counts it
// once (decisions file). Same hashing and payload as app/api/meta-capi/route.ts.

export interface CapiRequestContext {
  ip?: string | null;
  userAgent?: string | null;
  fbp?: string;
  fbc?: string;
  sourceUrl?: string;
}

export interface CapiUser {
  email?: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
  zip?: string;
}

const sha256 = (v: string) => createHash("sha256").update(v).digest("hex");
const norm = (v: string) => sha256(v.trim().toLowerCase());

export function capiContextFrom(req: Request, sourceUrl?: string): CapiRequestContext {
  const cookie = req.headers.get("cookie") ?? "";
  return {
    ip: req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip"),
    userAgent: req.headers.get("user-agent"),
    fbp: cookie.match(/_fbp=([^;]+)/)?.[1],
    fbc: cookie.match(/_fbc=([^;]+)/)?.[1],
    sourceUrl: sourceUrl || req.headers.get("referer") || undefined,
  };
}

export async function sendCapiEvent(
  eventName: string,
  eventId: string,
  user: CapiUser,
  ctx: CapiRequestContext,
  customData: Record<string, unknown> = {}
): Promise<{ ok: true } | { ok: false; error: string; skipped?: true }> {
  const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const token = process.env.META_CAPI_ACCESS_TOKEN;
  if (!serverTrackingEnabled()) return { ok: false, skipped: true, error: "not the production deployment" };
  if (!pixelId || !token) return { ok: false, skipped: true, error: "Meta CAPI not configured" };

  const userData: Record<string, string> = {};
  if (user.email) userData.em = norm(user.email);
  if (user.phone) userData.ph = sha256(user.phone.replace(/\D/g, ""));
  if (user.firstName) userData.fn = norm(user.firstName);
  if (user.lastName) userData.ln = norm(user.lastName);
  if (user.zip) userData.zp = norm(user.zip);
  if (ctx.ip) userData.client_ip_address = ctx.ip;
  if (ctx.userAgent) userData.client_user_agent = ctx.userAgent;
  if (ctx.fbp) userData.fbp = ctx.fbp;
  if (ctx.fbc) userData.fbc = ctx.fbc;

  const payload: Record<string, unknown> = {
    data: [
      {
        event_name: eventName,
        event_time: Math.floor(Date.now() / 1000),
        event_id: eventId,
        action_source: "website",
        event_source_url: ctx.sourceUrl,
        user_data: userData,
        custom_data: customData,
      },
    ],
    access_token: token,
  };
  if (process.env.META_TEST_EVENT_CODE) payload.test_event_code = process.env.META_TEST_EVENT_CODE;

  try {
    const res = await fetch(`https://graph.facebook.com/v20.0/${pixelId}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error(`[capi] ${eventName} rejected: HTTP ${res.status} ${detail.slice(0, 300)}`);
      return { ok: false, error: `HTTP ${res.status}` };
    }
    return { ok: true };
  } catch (err) {
    console.error(`[capi] ${eventName} failed:`, err);
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}
