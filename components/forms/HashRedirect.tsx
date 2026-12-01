"use client";

import { useEffect } from "react";

/**
 * Redirects when the page opens with a given #hash. Brief §7: /projects#design → /get-a-quote.
 * A URL fragment never reaches the server, so this can't be a 301 (decisions file).
 */
export default function HashRedirect({ hash, to }: { hash: string; to: string }) {
  useEffect(() => {
    if (window.location.hash === hash) window.location.replace(to);
  }, [hash, to]);
  return null;
}
