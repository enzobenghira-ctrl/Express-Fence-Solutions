"use client";

import { useEffect } from "react";
import { trackContactClick } from "@/lib/tracking";

/**
 * Brief §6: click_call / click_whatsapp on every tap of a phone or WhatsApp link, sitewide.
 * One document-level listener instead of an onClick on each of the ~15 links, so links added
 * later are covered too. Existing Meta "Contact" events on those links are unchanged.
 */
export default function ClickTracker() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.("a[href]");
      const href = link?.getAttribute("href") ?? "";
      const params = { page_path: window.location.pathname };
      if (href.startsWith("tel:")) trackContactClick("call", params);
      else if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href)) trackContactClick("whatsapp", params);
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);
  return null;
}
