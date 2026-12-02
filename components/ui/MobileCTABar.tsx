"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { whatsAppHrefForPath } from "@/lib/whatsapp";
import { MessageCircle, Phone } from "lucide-react";
import { trackEvent } from "@/lib/metaEvents";
import { trackFunnelClick } from "@/lib/analytics";
import { FUNNEL_ENTRY, SITE, type Funnel } from "@/lib/site-config";

// Brief §3: "Get a Quote" opens the Homeowner Quiz on homeowner pages (a link to
// /get-a-quote, which QuizLauncher opens as a modal) and the Pro form on trade pages.
const FUNNEL_BUTTON: Record<Funnel, { label: string; href: string }> = {
  home: { label: "Get a Quote", href: FUNNEL_ENTRY.homeQuote },
  trade: { label: "Get a Quote", href: FUNNEL_ENTRY.tradeApply },
};

/**
 * Phones only: the one sanctioned exception to "one primary, at most one secondary"
 * (owner decision 2026-12-01). It reads as one main action — the solid "Get a Quote" —
 * plus two compact quick contacts. WhatsApp lives only here on phones (the floating
 * bubble is desktop-only), so it stays.
 */
export default function MobileCTABar({ funnel = "home", proHref }: { funnel?: Funnel; proHref?: string }) {
  const cta = funnel === "trade" && proHref ? { ...FUNNEL_BUTTON.trade, href: proHref } : FUNNEL_BUTTON[funnel];
  const whatsapp = whatsAppHrefForPath(usePathname() ?? "/");
  return (
    // display lives in the class, not the style, or the inline style would override md:hidden
    <div className="efs-mobile-bar flex md:hidden">
      <a href={SITE.phone.href} onClick={() => trackEvent("Contact", { method: "phone" })} className="efs-mobile-bar-quick" aria-label={`Call ${SITE.phone.display}`}>
        <Phone size={20} strokeWidth={2.2} aria-hidden style={{ color: "var(--accent-text)" }} />
        <span>Call</span>
      </a>
      <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="efs-mobile-bar-quick" aria-label="Message us on WhatsApp">
        <MessageCircle size={20} strokeWidth={2.2} aria-hidden style={{ color: "var(--whatsapp)" }} />
        <span>WhatsApp</span>
      </a>
      <Link href={cta.href} onClick={() => trackFunnelClick(funnel, cta.label)} className="efs-mobile-bar-primary">
        {cta.label}
      </Link>
    </div>
  );
}
