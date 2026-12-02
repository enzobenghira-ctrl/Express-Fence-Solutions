// Shared rules for the site's decorative looping videos (HeroVideo, PartnersProofVideo).

/** Phones get the smaller video file. Matches the CSS breakpoint the video frames use. */
export const PHONE_QUERY = "(max-width: 767px)";

/** Visitors who ask for reduced motion keep the poster image and never download the video. */
export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/** Data Saver on, or a 2G-class connection (Network Information API; absent in Safari). */
export function wantsLessData(): boolean {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return Boolean(c?.saveData) || c?.effectiveType === "2g" || c?.effectiveType === "slow-2g";
}
