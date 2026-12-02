# Lighthouse mobile: before vs after (2026-12-01)

Settings for every run: Lighthouse 13.6.0, mobile, local headless Chrome. Scores are medians.

## A. Live site: December 1 baseline vs today (Phases 1–4 live)

- **Before:** see [lighthouse-baseline-2026-12-01.md](./lighthouse-baseline-2026-12-01.md), 3 runs per page.
- **After:** 3 runs per page, and 8 for the four pages marked *.
- **Event beacons blocked:** this time Meta's `facebook.com/tr` beacon and `/api/meta-capi` were blocked so no events reached the ad account. The pixel script itself still loaded.

| Page | Perf | A11y | Best practices† | SEO |
|---|---|---|---|---|
| / * | 90 → 86.5 | 96 → 96 | 77 → 100 | 100 → 100 |
| /homeowners | 89 → 93 | 96 → 100 | 77 → 100 | 100 → 100 |
| /trade * | 94 → 89 | 96 → 100 | 77 → 100 | 100 → 100 |
| /get-a-quote | 80 → 88 | 100 → 100 | 77 → 100 | 100 → 100 |
| /fence-installation-miami * | 92 → 86.5 | 96 → 96 | 77 → 100 | 100 → 100 |
| /projects | 77 → 92 | 96 → 96 | 77 → 100 | 100 → 100 |
| /products/wpc-fencing * | 84 → 87 | 96 → 100 | 77 → 73 | 100 → 100 |
| /about | 98 → 98 | 96 → 96 | 77 → 100 | 100 → 100 |
| /builders (new) | — → 84 | — → 100 | — → 100 | — → 100 |
| /pro (new) | — → 92 | — → 98 | — → 100 | — → 100 |

**Performance is noisy on the live site.** One page ranges by up to 18 points between runs: fence-Miami scored 77–95, and the homepage 80–95. Small live differences can't be told apart from noise.

**† Best practices isn't comparable between the two dates:**
- **Before: 77.** Meta's third-party cookies set off two audits.
- **After: mostly 100.** Blocking the beacon removed those cookies.
- **wpc-fencing: 73.** The blocked `/api/meta-capi` request logged a console error, which fails one audit.

None of these reflect code changes.

## B. Controlled A/B: the code that was live on December 1 vs Phase 5

- **The two builds:** A is the December 1 live code (`3336d52`); B is Phase 5. Both were built with identical flags: production view, tracking off.
- **The runs:** both served from the same machine, 5 alternating A/B runs per page. /homeowners was re-run with 8 each after the font-shift fix.
- **Why it's the fairer test:** network and timing noise hit both sides equally, so only code differences remain.

| Page | Perf | A11y | Best practices | SEO |
|---|---|---|---|---|
| / | 90 → 89 | 96 → 96 | 100 → 100 | 100 → 100 |
| /trade | 90 → 89 | 96 → 100 | 100 → 100 | 100 → 100 |
| /homeowners (after fix) | 85 → 87 | 96 → 100 | 100 → 100 | 100 → 100 |
| /fence-installation-miami | 88 → 90 | 96 → 96 | 100 → 100 | 100 → 100 |
| /products/wpc-fencing | 88 → 88 | 96 → 100 | 96 → 100 | 100 → 100 |
| /get-a-quote | 89 → 89 | 100 → 100 | 100 → 100 | 100 → 100 |
| /projects | 59 → 80 | 96 → 96 | 100 → 100 | 100 → 100 |
| /about | 99 → 99 | 96 → 96 | 100 → 100 | 100 → 100 |

**What changed:**
- **Fixed during QA:** /homeowners had an intermittent 0.596 layout shift. The new, shorter headline re-wrapped when the web font loaded and moved the centered hero. A fixed line break solved it, and the shift is now ≤ 0.073.
- **Not yet fixed:** / and /trade are about 1 point lower. Largest contentful paint is about 150–200 ms later, and every page loads about 8 kB more JavaScript, from the quiz launcher, click tracker and page-aware WhatsApp links added in Phases 2–5.
