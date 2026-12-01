// Final screens for the Homeowner Quiz and the Pro form (brief §4/§5 + decisions file),
// shown on /thank-you-home?screen=… and /thank-you-trade?screen=…. The customer only ever
// sees the screen, never the bucket. "{first}" is replaced with the first name when known.
// C (waitlist) and P3 (pro_spec) match the owner-approved auto-email wording.

export type HomeScreen = "book" | "supply" | "options" | "waitlist" | "out_of_area" | "callback";
export type ProScreen = "pro_call" | "pro_spec" | "pro_review" | "pro_spec_download";

export interface ScreenCopy {
  title: string;
  body: string;
}

export const HOME_SCREENS: Record<HomeScreen, ScreenCopy> = {
  book: { title: "You're a great fit.", body: "Pick a time for your free in-home measurement." },
  supply: { title: "Thanks!", body: "Our team will call you within one business day to confirm specs and quantities." },
  options: { title: "Thanks!", body: "We'll email you options that fit your project." },
  waitlist: {
    title: "Thanks!",
    body: "We don't have a crew scheduled in your area right now. We'll reach out when one is booked nearby, or we can supply the product for your own installer.",
  },
  out_of_area: { title: "We don't currently install in your area.", body: "If you have your own installer, we can supply the product." },
  callback: { title: "Thanks!", body: "We'll call you within 24 hours." },
};

export const PRO_SCREENS: Record<ProScreen, ScreenCopy> = {
  pro_call: { title: "Thanks, {first}. We'll call you today.", body: "Want to lock in a time now? Book a sample drop at your office or a job-site visit." },
  pro_spec: { title: "Thanks!", body: "Marcelo, our co-owner, will follow up personally to learn more and send our specs." },
  pro_review: { title: "Thanks!", body: "We'll review your account and call within one business day." },
  pro_spec_download: { title: "Thanks!", body: "We'll be in touch." },
};

export const isHomeScreen = (s: string | undefined): s is HomeScreen => Boolean(s && s in HOME_SCREENS);
export const isProScreen = (s: string | undefined): s is ProScreen => Boolean(s && s in PRO_SCREENS);
