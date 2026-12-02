// Tracking (Meta pixel + Conversions API, GA4, Google Ads) runs on the production
// deployment only. Previews and local builds never send events to the live ad accounts.

/** Browser side: baked in at build time from VERCEL_ENV (next.config.mjs). */
export const TRACKING_ENABLED = process.env.NEXT_PUBLIC_TRACKING === "1";

/** Server side: checked at request time. */
export function serverTrackingEnabled(): boolean {
  return process.env.VERCEL_ENV === "production";
}
