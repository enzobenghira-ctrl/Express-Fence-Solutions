# EFS brief — owner decisions (Dec 1, 2026)

Answers to the open questions on [efs-website-brief.md](./efs-website-brief.md).
**Where this file conflicts with the brief, this file wins.**

## 0. Before Phase 1: lead email in production

Status on 2026-12-01: **failing.**

- The production SMTP_* variables were created on Oct 14 and point at Locaweb, whose mailboxes were deactivated Oct 22.
- There is no SMTP_FROM.
- The last production deploy was Oct 14.

Ship `mail-from-info` first as Phase 0 and confirm a test lead lands in info@. Then start Phase 1.

Build everything on top of `mail-from-info`. Phase work happens on branch `efs-optimization`, which is cut from it.

## Conflicts

- **Source of truth.** The brief is the newer source. CLAUDE-express-fence.md and Claude's notes are updated to match:
  - no showroom
  - no address
  - no "World's #1 WPC Manufacturer"
  - no "never needs painting or sealing"
- **/projects#design.** A client-side script on /projects is fine. A URL fragment never reaches the server, so a 301 can't match it.
- **Screens.** Approved as proposed:
  - R → `options` screen
  - W → "we'll call you within 24 hours"
  - add `pro_review` (P4 + Verify)
  - add `pro_spec_download` (P5)
- **Tracking.**
  - `/api/lead` returns `{ screen, eventId, qualified }`.
  - GA4 logs the screen type. The bucket letter stays server-side only.
  - The Qualified events fire in the browser (pixel + Google Ads) and through CAPI with the same eventId.
- **Uploads.** Files upload directly from the browser to Vercel Blob. The lead email includes download links, not attachments.
- **Scoring before prices arrive.**
  - Load the draft zone minimums ($3k / $6k / $10k) and the 70% budget-gap threshold as env defaults.
  - Until unit prices exist, use the top of the customer's budget range as the project value:
    - budget top below the zone minimum → C
    - product-only answers → S/S+ by path
  - Mark those emails "estimate based on budget".
  - Midpoints once prices exist: 300+ ft = 400 ft.
  - Full outdoor package and container pool "need guidance" count as meeting the zone minimum and trigger A+.
- **Phase order.**
  - Hide the Builders & Developers nav link with the readiness gate until /builders exists.
  - The Partners strip moves to Phase 4.
- **/builders SEO title.** "Luxury Builder WPC Packages | Express Fence Solutions".
- **Spec table.** Keep the current composition table live until real specs exist. Swap it per product as the data arrives; never leave a product page with neither.
- **Paths and links.**
  - Use `content/` instead of `/data/`.
  - Architect links use `/pro?role=architect` everywhere.
- **Email subject.** Use county instead of city (no ZIP→city table needed).

## Questions

- **Calendar.** Reuse the existing Google Calendar booking (BookingForm / TradeCallBooking) for A/A+ and P1/P2.
- **Samples, spec-kit and pallet forms.** Keep them as they are.
- **Thank-you pages.** Do conversions depend on those URLs?
  - The site code fires no conversion when they load; every event fires on form submit.
  - Any URL-based conversion rules would be set up inside Meta or Google Ads, which can't be checked from the repo.
  - Either way, keep /thank-you-home and /thank-you-trade working as the final-screen routes (e.g. `/thank-you-home?screen=book`) so nothing breaks. The owner will move ad optimization to the Qualified events.
- **/trade/apply?installer=1** → `/pro?role=contractor`.
- **Google Business Profile.** The current link (`g.page/r/CYJgn-z3BeA1EBM`) is treated as the **old profile**: the brief says to show a profile link only "once EFS supplies the profile URL". Hide the link and reviews badge until the owner sends the new profile URL.
- **Lighthouse.** Record mobile scores from the live site now as the baseline (taken 2026-12-01, before any change).
- **Brief.** Saved as `docs/efs-website-brief.md` and committed.
- **Prices.** The owner adds them directly in Vercel env vars when Phase 2 starts. Claude only names the variables and never asks for the values in chat.

## Later decisions

- **Phase 1** approved 2026-12-01, judgment calls included:
  - "South Florida" as the short service-area label
  - no separate Trade Program header button
  - the extra fence-Miami claim rewording
- **Benches** (2026-12-01): no /products index. In Phase 4, add an "Also available: WPC benches" link on the WPC product pages.
- **Instant alert** (2026-12-01): skip Twilio for now; use Gmail notifications. The alert code stays in, off while the TWILIO_* vars are unset.
- **Prices**: the owner adds them in Vercel later. Budget-based scoring is fine until then.
- **Phase 0** confirmed 2026-12-01: the test lead arrived in the info@ inbox.

- **No container arrival timing in public** (2026-12-01). These are all removed, including from emails and auto-emails:
  - next-container dates, arrival schedules, countdowns and "arriving" badges
  - the container schedule page (301 to /trade) and every link to it

  "Container allocation" stays only as a program feature on /trade, with no dates. It's removed from the homepage, /about and /builders. This overrides the brief's "Container allocation" hero bullet and the "lead times and container allocation" /builders FAQ.
- **Buttons** (2026-12-01): one primary and at most one secondary button per group, sitewide.
  - Homepage hero: primary "Get a Home Quote" (quiz), secondary outline "Builders & Contractors" (/builders). This overrides the brief's three hero CTAs.
  - Hero bullets: Trade pricing · Samples brought to you · Delivered to your job site.
  - /builders has a trade-program link near the top for contractors who only want supply.
  - The "How can we help?" cards stay as they are.
  - **Exception: the sticky mobile bar keeps all three.** "Get a Quote" is the solid primary button; Call and WhatsApp are compact icon buttons with short labels, so the bar reads as one main action plus two quick contacts. (The floating WhatsApp bubble is hidden on phones, so this bar is WhatsApp's only place there.)

- **Trust facts and warranty** (2026-12-02):
  - Trust strip: "Family-owned since 2023" and "10-year manufacturer warranty on WPC fences & pergolas". Owner confirmed (2026-12-02) that all WPC fence boards and pergolas EFS sells are covered. No license, insurance, COI or projects-completed claims anywhere.
  - Manufacturer warranties: WPC fence boards and pergolas, 10-year limited, covering manufacturing defects when installed per the manufacturer's instructions under normal service conditions. WPC decking, 10 years on hollow and 15 years on solid flooring, under normal conditions and as designed. Cladding, gates and the other products have no warranty claim yet.
  - Always say "manufacturer warranty". It covers manufacturing defects, not installation workmanship or aluminum components.
  - Claims: "Contact us and we'll handle the claim with the manufacturer."
  - **Never name the suppliers or manufacturers on the site**, in this repo, or in spec sheets we publish (strip their branding first).
- **No contractor top bar** (2026-12-02): the "Contractor? Open a trade account" bar above the nav is removed on every page. This overrides brief §3. Contractors still reach /trade from the nav, the homepage, the footer and /about.
- **/projects hero video** (2026-12-02): a looping, muted drone video replaces the cream hero background, with the same eyebrow, heading and subtext, and the same hero height. Files in public/videos/: 1080p (desktop) and 720p (phones), each as WebM (VP9) and MP4 (H.264), with no audio, plus a poster frame. The loop fades its last second into its first. The video starts 2.5 s after the page loads. Reduced-motion, Data Saver and 2G visitors keep the poster. The 6.7 MB source isn't in the repo.
  - **Update 2026-12-03 (owner):** no delay. The video starts as soon as the page appears, on a fresh load and on client-side navigation. The `<video>` is in the server HTML (autoplay, muted, loop, playsInline, preload="auto"), and `<source media>` picks 720p on phones and 1080p otherwise. The poster stays underneath, and the video crossfades in once it plays. The files were re-encoded with 1 keyframe per second at the same bitrates. MP4s keep moov first, and all WebMs (the partners ones too, remuxed losslessly) now keep their Cues index first. No `<link rel="preload" as="video">`: Chrome, Firefox and WebKit all ignore it, and Chrome and Firefox log a console warning. The owner accepted a small Lighthouse drop for the immediate start.
- **Partners proof video** (2026-12-02): a looping video goes in the "Trusted by South Florida builders" section, under the logos, on the homepage and /builders (not /about). A "Send your plans" button (to /pro?role=developer) sits below it, with no caption. The owner confirmed it is real footage of a real job. Files are in public/videos/partners-proof-*: desktop at 1920x824 and phones at a 1280x720 16:9 crop, each as WebM and MP4, with no audio. The loop starts on the wide pergola shot, so it restarts on the edit's own cut. It loads only near the viewport, plays only on screen, and reduced motion, Data Saver and 2G get the poster. The source (Downloads/Bring.mp4) isn't in the repo.

## Parked

- **Lead Google Sheet** (parked 2026-12-01):
  - Leads keep going to info@ and Blob in the meantime.
  - `GOOGLE_SHEET_ID` stays set in Production. A failed Sheet write never blocks delivery and never triggers the retry job; it's only logged.
  - **Today:** the live service account (`express-fence-solutions@midyear-bivouac-500615-p2.iam.gserviceaccount.com`, Google Cloud project 1069011296386) can't write rows. The Sheets API is disabled in that project, and the owner can't open it.
  - **Replacement in progress:** a new Google Cloud project "EFS Website" (owned by info@) and a service account `efs-website` exist. Creating its key is blocked by an organization policy.
  - **Next steps:**
    1. Grant info@ the **Organization Policy Administrator** role.
    2. Override the service-account key policy on the "EFS Website" project only, not the whole organization.
    3. Run the key script. It creates the key and sets `GOOGLE_SERVICE_ACCOUNT_EMAIL` and `GOOGLE_PRIVATE_KEY` in Vercel.
    4. Enable the Sheets and Calendar APIs in "EFS Website".
    5. Share the lead Sheet and the booking calendar with the new service account.
    6. Redeploy and send one test lead.

- **Layout script trim** (deferred 2026-12-02):
  - After Phase 5, `/` and `/trade` score about 1 Lighthouse point lower than on December 1 in the controlled A/B. The cause is ~8 kB more layout-level JavaScript: the quiz launcher, the click tracker and the page-aware WhatsApp button.
  - The owner chose to skip it for now, since no visitor would notice. Do it later, alongside a content update, on its own branch with a preview and a re-run of the controlled A/B.
