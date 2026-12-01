import { get } from "@vercel/blob";
import { verifyFileSignature } from "@/lib/server/file-links";

// Signed download for files customers uploaded with a lead (quiz photos, builder plans).
// Links are generated server-side for the team email (lib/server/file-links.ts); without a
// valid signature nothing is served, so the private store stays private.

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const pathname = params.get("p") ?? "";
  if (!pathname.startsWith("lead-uploads/") || !verifyFileSignature(pathname, params.get("s") ?? "")) {
    return new Response("Not found", { status: 404 });
  }
  try {
    const result = await get(pathname, { access: "private", useCache: false, abortSignal: AbortSignal.timeout(20000) });
    if (!result || result.statusCode !== 200) return new Response("Not found", { status: 404 });
    const name = pathname.split("/").pop() ?? "file";
    return new Response(result.stream, {
      headers: {
        "Content-Type": result.blob.contentType || "application/octet-stream",
        "Content-Disposition": `attachment; filename="${name.replace(/["\\\r\n]/g, "_")}"`,
        "Cache-Control": "private, no-store",
        "X-Robots-Tag": "noindex",
      },
    });
  } catch (err) {
    console.error(`[lead-file] Couldn't read ${pathname}:`, err);
    return new Response("Couldn't read the file", { status: 502 });
  }
}
