import { NextResponse } from "next/server";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { clientIp, rateLimit } from "@/lib/rate-limit";

// Client uploads straight from the browser to the PRIVATE Blob store (decisions file):
// quiz photos and builder plans skip /api/lead's 4.5 MB request limit. This route only
// issues short-lived upload tokens, restricted to lead-uploads/ and to the allowed types and
// sizes. /api/lead later confirms each file exists before linking it in the lead email.
// Client side (Phase 3): upload(`lead-uploads/${kind}/${name}`, file, { access: "private",
// handleUploadUrl: "/api/upload", clientPayload: kind }) with kind "photo" or "plan".

const MB = 1024 * 1024;
const RULES: Record<string, { types: string[]; maxBytes: number }> = {
  photo: { types: ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"], maxBytes: 10 * MB },
  plan: {
    // DWG has no single MIME type; browsers often send octet-stream for it.
    types: ["application/pdf", "image/jpeg", "image/png", "image/vnd.dwg", "application/acad", "application/x-dwg", "application/dwg", "application/octet-stream"],
    maxBytes: 25 * MB,
  },
};

export async function POST(req: Request) {
  if (!rateLimit(`upload:${clientIp(req)}`, 30, 10 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many uploads — please wait a few minutes." }, { status: 429 });
  }
  let body: HandleUploadBody;
  try {
    body = (await req.json()) as HandleUploadBody;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  try {
    const result = await handleUpload({
      request: req,
      body,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const rule = RULES[clientPayload ?? ""];
        if (!rule || !pathname.startsWith(`lead-uploads/${clientPayload}/`) || pathname.includes("..")) {
          throw new Error("Upload not allowed.");
        }
        return {
          allowedContentTypes: rule.types,
          maximumSizeInBytes: rule.maxBytes,
          addRandomSuffix: true,
          validUntil: Date.now() + 15 * 60 * 1000,
        };
      },
    });
    return NextResponse.json(result);
  } catch (err) {
    console.warn("[upload] Refused or failed:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "That file couldn't be uploaded." }, { status: 400 });
  }
}
