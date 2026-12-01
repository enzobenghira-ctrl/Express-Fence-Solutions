import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import { SITE } from "@/lib/site-config";

// Download links for files customers upload (quiz photos, builder plans). The files sit in
// the PRIVATE Blob store, so the lead email links to /api/lead-file with an HMAC signature
// instead (decisions file: "download links, not attachments"). Only someone holding the
// emailed link can fetch the file. Key: LEAD_FILE_SECRET, or derived from CRON_SECRET.

function key(): Buffer | null {
  const own = process.env.LEAD_FILE_SECRET;
  if (own) return Buffer.from(own);
  const cron = process.env.CRON_SECRET;
  return cron ? createHmac("sha256", cron).update("efs-lead-file-links").digest() : null;
}

function sign(pathname: string, k: Buffer): string {
  return createHmac("sha256", k).update(pathname).digest("base64url");
}

/** Absolute signed link, or null when no signing key is configured. */
export function signedFileUrl(pathname: string): string | null {
  const k = key();
  if (!k) return null;
  return `${SITE.url}/api/lead-file?p=${encodeURIComponent(pathname)}&s=${sign(pathname, k)}`;
}

export function verifyFileSignature(pathname: string, signature: string): boolean {
  const k = key();
  if (!k || !pathname || !signature) return false;
  const expected = Buffer.from(sign(pathname, k));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}
