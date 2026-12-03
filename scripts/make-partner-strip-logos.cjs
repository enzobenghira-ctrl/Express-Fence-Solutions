// Turns the four newer partners' official logos (downloaded from each partner's own website)
// into transparent PNGs in one dark color, for the partners strip. Same rules as
// make-strip-logos.cjs: only the background (-> transparent) and the color (-> #1A1918)
// change; every pixel's coverage comes from the original, so shapes and lettering stay exactly
// as drawn. Raster originals are never resized; the SVG is rasterized once at 2x its viewBox.
// White inside a logo (ANC's background, Living Earth's name band, the white line through the
// SFC monogram) is treated as paper and becomes transparent, as in a one-color print.
// Usage (from the repo root): node scripts/make-partner-strip-logos.cjs
const sharp = require("sharp");
const path = require("path");

const DIR = path.join(__dirname, "..", "public", "partners");
const DARK = [0x1a, 0x19, 0x18];

const clamp01 = (v) => Math.max(0, Math.min(1, v));
/** 1 for ink, 0 for white: how far the pixel's lightest channel is from white. */
const notWhite = (r, g, b, inkMin) => clamp01((250 - Math.min(r, g, b)) / (250 - inkMin));

function crop(alpha, W, H) {
  let x0 = W, x1 = -1, y0 = H, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (alpha[y * W + x] > 0) {
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  return { x0, y0, x1, y1 };
}

async function convert(input, coverage, outName) {
  const { data, info } = await input.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height;
  const alpha = new Uint8Array(W * H);
  for (let p = 0; p < W * H; p++) {
    const r = data[p * 4], g = data[p * 4 + 1], b = data[p * 4 + 2], a = data[p * 4 + 3] / 255;
    const v = Math.round(255 * a * coverage(r, g, b));
    alpha[p] = v < 4 ? 0 : v; // drop near-invisible specks so the crop is tight
  }
  const bx = crop(alpha, W, H);
  const pad = 2, w = bx.x1 - bx.x0 + 1 + pad * 2, h = bx.y1 - bx.y0 + 1 + pad * 2;
  const out = Buffer.alloc(w * h * 4);
  for (let y = bx.y0; y <= bx.y1; y++) for (let x = bx.x0; x <= bx.x1; x++) {
    const o = ((y - bx.y0 + pad) * w + (x - bx.x0 + pad)) * 4;
    out[o] = DARK[0]; out[o + 1] = DARK[1]; out[o + 2] = DARK[2]; out[o + 3] = alpha[y * W + x];
  }
  await sharp(out, { raw: { width: w, height: h, channels: 4 } }).png({ compressionLevel: 9 }).toFile(path.join(DIR, outName));
  console.log(outName, `${w}x${h}`, `inkHeight ${bx.y1 - bx.y0 + 1}`, `(from ${W}x${H})`);
}

(async () => {
  // South Florida Contractors: official SVG (orange/charcoal, white + gray line through "SFC").
  // 2x the 596x132 viewBox (density 144). Orange, charcoal and gray are ink; the white line is paper.
  await convert(sharp(path.join(DIR, "south-florida-contractors-logo.svg"), { density: 144 }),
    (r, g, b) => notWhite(r, g, b, 200), "south-florida-contractors-logo-strip.png");

  // ANC America: navy and dark red on an opaque white background (895x280).
  await convert(sharp(path.join(DIR, "anc-america-logo.png")),
    (r, g, b) => notWhite(r, g, b, 120), "anc-america-logo-strip.png");

  // JP General Construction: silver/gold monogram and navy lettering, already transparent
  // (300x184). Its light silver is ink, so coverage is the file's own alpha only.
  await convert(sharp(path.join(DIR, "jp-general-construction-logo.png")),
    () => 1, "jp-general-construction-logo-strip.png");

  // Living Earth Remodelers: green house and trees, name in green on a white band (1080x1080,
  // transparent outside). Green is ink; the white band is paper.
  await convert(sharp(path.join(DIR, "living-earth-remodelers-logo.png")),
    (r, g, b) => notWhite(r, g, b, 120), "living-earth-remodelers-logo-strip.png");
})();
