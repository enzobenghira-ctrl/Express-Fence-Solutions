// Turns the two partner JPEGs into transparent PNGs in one dark color, for the partners strip.
// Only the background (-> transparent) and the color (-> #1A1918) change; every pixel's
// coverage comes from the original, so the shapes and lettering stay exactly as drawn.
// No resizing: output is the original pixels, tight-cropped with 2 px transparent padding.
// Usage: node make-strip-logos.cjs <sharp-dir> <blanco.jpg> <coastal.jpg> <outDir>
const [, , sharpDir, blancoIn, coastalIn, outDir] = process.argv;
const sharp = require(require.resolve("sharp", { paths: [sharpDir] }));
const path = require("path");

const DARK = [0x1a, 0x19, 0x18];
const NOISE = 14; // JPEG noise floor in the flat background (measured: background within ~0–24)

function crop(alpha, W, H) {
  let x0 = W, x1 = -1, y0 = H, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (alpha[y * W + x] > 0) {
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  return { x0, y0, x1, y1 };
}

async function convert(file, coverage, outName) {
  const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, C = info.channels;
  const alpha = new Uint8Array(W * H);
  for (let p = 0; p < W * H; p++) alpha[p] = coverage(data[p * C], data[p * C + 1], data[p * C + 2]);
  const b = crop(alpha, W, H);
  const pad = 2, w = b.x1 - b.x0 + 1 + pad * 2, h = b.y1 - b.y0 + 1 + pad * 2;
  const out = Buffer.alloc(w * h * 4);
  for (let y = b.y0; y <= b.y1; y++) for (let x = b.x0; x <= b.x1; x++) {
    const o = ((y - b.y0 + pad) * w + (x - b.x0 + pad)) * 4;
    out[o] = DARK[0]; out[o + 1] = DARK[1]; out[o + 2] = DARK[2]; out[o + 3] = alpha[y * W + x];
  }
  const dest = path.join(outDir, outName);
  await sharp(out, { raw: { width: w, height: h, channels: 4 } }).png({ compressionLevel: 9 }).toFile(dest);
  console.log(outName, `${w}x${h}`, `(content ${b.x1 - b.x0 + 1}x${b.y1 - b.y0 + 1} from ${W}x${H})`);
}

const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
// Rescale so the noise floor maps to 0 and full ink maps to 255.
const level = (ink, full) => (ink <= NOISE ? 0 : clamp(((ink - NOISE) / (full - NOISE)) * 255));

(async () => {
  // Blanco: black lettering + a light teal rule on white. Coverage = how far each pixel is from
  // white toward its own ink color: black for the lettering, teal (R≈160, measured) for the rule.
  const TEAL_R = 160;
  await convert(blancoIn, (r, g, b) => {
    const chroma = Math.max(r, g, b) - Math.min(r, g, b);
    if (chroma > 25) return level(255 - r, 255 - TEAL_R); // teal rule
    return level(255 - (r + g + b) / 3, 255);              // black lettering
  }, "blanco-logo-strip.png");

  // Coastal: white line art on a near-black square. Coverage = brightness above the background.
  await convert(coastalIn, (r, g, b) => level(Math.max(r, g, b), 250), "coastal-signature-homes-logo-strip.png");
})();
