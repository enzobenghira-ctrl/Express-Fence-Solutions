// Brief §9: keep https://wa.me/13059679202, with page-specific prefilled text so the team
// can see where each chat came from. (/get-a-quote's own buttons name the project instead:
// lib/get-a-quote/booking.ts → whatsAppBookingUrl.)

import { SITE } from "@/lib/site-config";

export const WHATSAPP_TEXT = {
  homeowner: "Hi! I'm interested in a project at my home.",
  builder: "Hi! I'm a builder and I'd like to talk about a project.",
  contractor: "Hi! I'm a contractor and I'd like to ask about a trade account.",
  general: "Hi! I'd like to ask about a project.",
} as const;

export type WhatsAppAudience = keyof typeof WHATSAPP_TEXT;

export function audienceForPath(pathname: string): WhatsAppAudience {
  if (pathname.startsWith("/builders")) return "builder";
  if (pathname.startsWith("/trade") || pathname.startsWith("/pro") || pathname.startsWith("/thank-you-trade")) return "contractor";
  if (["/homeowners", "/get-a-quote", "/fence-installation-miami", "/thank-you-home"].some((p) => pathname.startsWith(p))) return "homeowner";
  return "general";
}

export function whatsAppHref(audience: WhatsAppAudience): string {
  return `${SITE.whatsapp}?text=${encodeURIComponent(WHATSAPP_TEXT[audience])}`;
}

export const whatsAppHrefForPath = (pathname: string) => whatsAppHref(audienceForPath(pathname));
