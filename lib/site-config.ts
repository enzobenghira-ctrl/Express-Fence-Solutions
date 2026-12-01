// Single source of truth for NAP, navigation and funnel entry points.
// Change business facts here, not in components.

export type Funnel = "trade" | "home";

export const SITE = {
  name: "Express Fence Solutions",
  legalName: "Express Fence Solutions LLC",
  url: "https://expressfencesolutions.com",
  phone: {
    display: "(305) 967-9202",
    href: "tel:+13059679202",
    e164: "+13059679202",
  },
  whatsapp: "https://wa.me/13059679202",
  email: "info@expressfencesolutions.com",
  // Service-area business: no showroom, warehouse or public address anywhere (brief §1/§3/§9).
  // South to north. Drives schema areaServed, service-area copy and the contact form's
  // location options. Keep in sync with SERVICE_ZIP_RANGES in lib/booking-config.ts.
  serviceCounties: ["Miami-Dade", "Broward", "Palm Beach", "Martin", "St. Lucie", "Okeechobee"],
  serviceArea: "Miami-Dade, Broward, Palm Beach, Martin, St. Lucie and Okeechobee counties",
  /** For badges, titles and tight spaces where the full county list won't fit. */
  serviceAreaShort: "South Florida",
  /** Brief §3: the sentence that replaces every showroom mention. */
  serviceAreaLine:
    "Serving Miami-Dade, Broward, Palm Beach, Martin, St. Lucie and Okeechobee counties. Samples brought to your home, office or job site.",
  positioning: "Premium WPC outdoor systems for South Florida. Supplied, delivered and installed.",
  instagram: "https://www.instagram.com/express_fence_solutions/",
  // The new service-area Google Business Profile. null until the owner sends its URL; while
  // null, every profile link and the Google rating badge are hidden (decisions file).
  // The old profile (g.page/r/CYJgn-z3BeA1EBM) must not be linked.
  googleBusinessProfile: null as string | null,
  googleReviewUrl: null as string | null,
} as const;

export const FUNNEL_ENTRY = {
  tradeHub: "/trade",
  /** Every trade/contractor CTA: the Pro form with the contractor branch preselected (brief §5). /trade/apply 301s here. */
  tradeApply: "/pro?role=contractor",
  /** Builder/developer CTAs ("Send your plans"). */
  builderPlans: "/pro?role=developer",
  /** Architect/designer CTAs (decisions file: /pro?role=architect everywhere). */
  architect: "/pro?role=architect",
  /** Role not known yet, e.g. "Install this for your clients?". */
  pro: "/pro",
  /** The Homeowner Quiz; links here open it in a modal (components/forms/QuizLauncher). */
  homeQuote: "/get-a-quote",
} as const;

export interface NavLink {
  label: string;
  href: string;
}

// Benches and WPC decking stay live (/products/benches, /products/wpc-decking) but are off
// the main nav and footer product columns (brief §3).
export const PRODUCT_NAV: NavLink[] = [
  { label: "WPC Fencing", href: "/products/wpc-fencing" },
  { label: "WPC Cladding", href: "/products/wpc-cladding" },
  { label: "WPC Pergolas", href: "/products/wpc-pergolas" },
  { label: "WPC Gates", href: "/products/gates" },
  { label: "Aluminum Fences", href: "/products/aluminum-fences" },
  { label: "Aluminum Gates", href: "/products/aluminum-gates" },
  { label: "Aluminum Pergolas", href: "/products/aluminum-pergolas" },
  { label: "Container Pools", href: "/products/container-pools" },
];

// Brief §3 nav order: Products (dropdown, rendered first by the header) · Projects ·
// Builders & Developers · Contractors (Trade) · Homeowners · phone number (rendered last).
// SiteShell drops links to pages that aren't ready yet (lib/content-readiness.ts), so
// /builders stays hidden until the page exists.
export const MAIN_NAV: NavLink[] = [
  { label: "Projects", href: "/projects" },
  { label: "Builders & Developers", href: "/builders" },
  { label: "Contractors (Trade)", href: FUNNEL_ENTRY.tradeHub },
  { label: "Homeowners", href: "/homeowners" },
];
