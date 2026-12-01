import "server-only";
import { lookup } from "dns/promises";
import { websiteHost } from "@/lib/server/scoring";

/**
 * Does the Pro form's website answer resolve? true/false from DNS (3 s timeout; a timeout
 * counts as "doesn't resolve"), or null when there's no hostname to check (empty, invalid,
 * or an Instagram handle — Instagram is taken as given).
 */
export async function websiteResolves(site: string | undefined): Promise<boolean | null> {
  const host = websiteHost(site);
  if (!host) return null;
  try {
    await Promise.race([
      lookup(host),
      new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 3000)),
    ]);
    return true;
  } catch {
    return false;
  }
}
