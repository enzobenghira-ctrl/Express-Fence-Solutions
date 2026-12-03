# EFS Website Optimization Brief for Claude Code

Dec 1, 2026 · enzo

> Transcribed from "EFS Website Optimization Brief for Claude Code.pdf" (19 pages).
> Where this brief conflicts with [efs-brief-decisions.md](./efs-brief-decisions.md), the decisions file wins.

## 1. Context and ground rules

This is a cleanup and funnel upgrade of expressfencesolutions.com, not a redesign. Keep the current design system, layout, colors, fonts, images and page structure unless a section below says to change it.

**The business.** Express Fence Solutions LLC supplies and installs premium WPC (wood-plastic composite) fencing and outdoor living systems in South Florida: WPC fences (WPC boards on aluminum posts), gates, pergolas, wall cladding, aluminum systems, container pools and outdoor living packages. It is a service-area business: no showroom, warehouse or public address.

**The goal.** Grow sales to Miami luxury home builders, developers and large-job contractors, and keep serving homeowners who are a good fit. Every form must qualify leads so the team spends time only on jobs it will take.

**Ground rules for Claude Code**

- Do not redesign. Reuse existing components, styles and page templates.
- Change only what this brief lists. If something seems wrong but isn't listed, note it in the final report instead of changing it.
- Never put prices, price-per-foot figures or scoring thresholds in client-side code, page HTML or public JSON. All pricing logic runs server-side (section 6).
- Never invent facts: license numbers, years in business, warranty terms, partner quotes, project details or review counts. Use the placeholders in section 10 and leave them visibly marked `[TODO]` until EFS fills them.
- Keep the site deployable on Vercel. All form submissions still go to info@expressfencesolutions.com.
- Work in the phases in section 11. Run the acceptance checks at the end of each phase before starting the next.

## 2. Audiences and positioning

The site serves four audiences in this priority order. Navigation, hero paths and CTAs follow this order.

| Priority | Audience | What they want | Primary CTA | Destination |
|---|---|---|---|---|
| 1 | Luxury builders & developers | A project partner: full outdoor scope, schedule fit, proof, one contact | Send your plans | /builders (new) + Pro form |
| 2 | Contractors (fence, pool, landscape, GC) | Reliable supply, margin, samples, delivery | Open a trade account | /trade + Pro form |
| 3 | Architects & designers | Specs, CAD details, samples | Get spec support | /trade?role=architect + Pro form |
| 4 | Homeowners | A finished backyard, a free in-person measurement | Get a home quote | /homeowners + Homeowner Quiz |

**Positioning line (use sitewide):** Premium WPC outdoor systems for South Florida. Supplied, delivered and installed.

**Tone.** Calm, precise, premium. Write for a builder deciding whether EFS is safe to put in front of a client. Specifics over adjectives. No hype words like "best", "amazing" or "#1".

**Do not** show prices anywhere. EFS quotes only after a call or an in-person visit.

## 3. Sitewide cleanup

These changes apply to every page, header and footer.

### Remove

- [ ] Every mention of the Okeechobee showroom and the address 8031 US-441, Okeechobee, FL 34974: header, hero bullets, contact sections, footer, About, trade FAQ, meta descriptions, and "Get directions" links. Keep Okeechobee only as a county in the service-area list.
- [ ] Pickup language in the trade FAQ. Replace it with delivery terms (section 7, Trade).
- [ ] Homeowner FAQ line "Outside that area? Request a quote anyway."
- [ ] The "Contractor? Open a trade account" top banner on /homeowners, /get-a-quote and /fence-installation-miami. Keep it on the homepage, /products/\*, /projects and /trade.
- [ ] Benches and WPC decking from the main nav and footer product columns. Keep their pages live and reachable from /products.
- [ ] The `meta keywords` tag on every page.
- [ ] Every old quote or booking form once the new forms ship: /get-a-quote 4-step form, the booking form on /fence-installation-miami, the #design package builder on /projects, and the 3-step /trade/apply form. Redirect old URLs to the new forms (section 7).

### Change

- [ ] Showroom wording becomes service-area wording: "Serving Miami-Dade, Broward, Palm Beach, Martin, St. Lucie and Okeechobee counties. Samples brought to your home, office or job site."
- [ ] Absolute product claims become defensible ones. "Never needs painting, sealing or staining" → "No painting or sealing required". "Won't rot, warp or splinter" → "Resists rot, warping and splintering". "Zero Maintenance, Ever" → "Low maintenance: an occasional rinse". Add "Backed by a `[TODO: warranty years]`-year warranty" where a warranty page exists.
- [ ] Footer tagline "Make your dream home a reality" → "Premium WPC outdoor systems. Supplied, delivered, installed."
- [ ] Main nav order: Products · Projects · Builders & Developers · Contractors (Trade) · Homeowners · phone number.
- [ ] Floating contact bar: keep Call and WhatsApp; the "Get a Quote" button opens the Homeowner Quiz on homeowner pages and the Pro form on /builders and /trade.

### Add

- [ ] A trust strip component, reused on the homepage, /builders, /trade, /homeowners and product pages: `[TODO: years]` years in business · Licensed & insured `[TODO: license #]` · `[TODO: # projects]` projects completed · `[TODO: warranty]`-year warranty · Family-owned. Hide any item whose value is still `[TODO]` in production.
- [ ] A Partners strip (section 8) on the homepage and /builders.
- [ ] A link to the Google Business Profile and a Google rating badge once EFS supplies the profile URL. Hide until then.

## 4. Homeowner Project Quiz

One quiz replaces every homeowner form on the site. It lives at **/get-a-quote** and opens as a modal from every "Get a Home Quote" button. Every "Want this? Get a Quote" link on /projects passes the product as a preselect (e.g. `?product=pergola`).

**Format rules**

- One question per screen, large tap buttons, a progress bar, a Back button. No dropdowns.
- Contact details come last. Save answers in session storage so a refresh doesn't lose progress.
- Mobile-first; most traffic comes from Meta and Google on phones.
- Show no prices and no scores. The customer only sees the next question and the final message.
- Pass UTM parameters and the page URL through as hidden fields.

**Questions**

1. **What's your project's zip code?** Text field, 5 digits. Checked server-side against the zone table (section 6). Out-of-area zips skip to the out-of-area message, but contact details are still collected (optional) for supply-only follow-up.
2. **What are you planning?** Multi-select: WPC fence · Pedestrian/side gate · Driveway gate · Pergola · Wall cladding · Container pool · Full outdoor package.
3. **How would you like to do this project?** Single select:
   - EFS installs it (we measure, supply and install)
   - I have my own installer or contractor (product only)
   - I'll install it myself (product only)
   - Not sure yet, help me decide (scored as EFS installs)
4. **Size**, shown only for products picked in Q2:
   - Fence length: Under 75 ft · 75–150 ft · 150–300 ft · 300+ ft · Not sure. Helper: "An average backyard is about 150 ft."
   - Gates: 1 · 2 · 3+
   - Pergola: Small (up to 10×10 ft) · Medium (up to 12×16 ft) · Large (bigger than 12×16 ft)
   - Cladding: Under 200 sq ft · 200–500 sq ft · 500+ sq ft
   - Container pool: Interested, need guidance
5. **Would you consider adding any of these?** Multi-select: Pergola · Container pool · Cladding feature wall · Gates · No, just this. Show only options not already picked.
6. **Product-only follow-up**, only if Q3 was a product-only answer:
   - Delivery or pickup? Delivery to my address · I'll arrange pickup
   - Own installer: Who is installing? (company name, optional)
   - DIY: Required checkbox: "I understand EFS supplies the product and installation is my responsibility."
7. **Do you own the property?** Yes · No, I'm renting · I'm a builder or contractor. The last option ends the quiz and sends them to the Pro form with answers carried over.
8. **Is an HOA involved?** Yes · No · Not sure.
9. **When do you want it done?** Within 1 month · 1–3 months · 3–6 months · Just researching.
10. **What investment range are you considering?** Under $5k · $5k–$10k · $10k–$20k · $20k–$40k · $40k+. Helper: "This helps us recommend the right materials and scope. There's no commitment."
11. **Your details:** Name (required) · Mobile phone (required) · Email (required) · "OK to text me" checkbox · Notes (optional) · Photo upload of the area (optional, up to 5 images).

**Final screens by bucket** (bucket rules in section 6). The customer never sees the bucket name.

| Bucket | Final screen |
|---|---|
| A / A+ | "You're a great fit. Pick a time for your free in-home measurement." Embedded booking calendar `[TODO: calendar tool]` + call button. |
| S / S+ | "Thanks! Our team will call you within one business day to confirm specs and quantities." |
| B | "Thanks! We'll email you options that fit your project." No calendar. |
| C | "Thanks! We're not scheduling installs in your area this week. We'll reach out when a crew is nearby, or we can supply the product for your own installer." |
| D (out of area) | "We don't currently install in your area. If you have your own installer, we can supply the product." Optional contact fields. |

## 5. Pro form (builders, developers, contractors, architects)

One form with three branches replaces /trade/apply. It lives at **/pro** and opens from every builder, trade and architect CTA. Links can preselect a role (`/pro?role=developer`, `/pro?role=contractor`, `/pro?role=architect`). Same format rules as the Homeowner Quiz: one question per screen, taps where possible, contact last, no prices shown.

**Q1. What best describes you?** Developer / home builder · General contractor · Fence, pool or landscape contractor · Architect / designer · I'm a homeowner (links to the Homeowner Quiz).

**Branch A: Developers, builders, general contractors** (project-based)

1. Project location (city or zip)
2. Project type: Single luxury home · Multiple homes / community · Renovation · Commercial
3. Scope, multi-select: Fence · Gates · Pergolas · Cladding · Container pool · Full outdoor package
4. Rough size: number of homes or units, and approximate fence length if known (both optional)
5. Project stage: Design · Permitting · Under construction · Finishing
6. Supply only · Supply + EFS installation · Not sure
7. How often do you build? This project only · 2–5 projects a year · 6+ a year
8. Upload plans or renderings (optional; PDF, DWG, JPG, PNG; up to 25 MB total)
9. Company name (required) · Company website (required) · Name · Role · Phone · Email

**Branch B: Fence, pool and landscape contractors** (volume-based)

1. Service area (counties, multi-select)
2. Products you'd buy, multi-select
3. Estimated monthly material spend: $20k–$35k · $35k–$50k · $50k+ (maps to the Standard, Partner and Anchor tiers on /trade). Helper: "Trade accounts start at $20k a month." $20k/month is the minimum to be approved for a trade account, so there is no lower option.
4. What do you install now? Multi-select: Composite · Vinyl/PVC · Aluminum · Wood · Other
5. Delivery or pickup?
6. Company name (required) · License # (optional) · Website or Instagram (required) · Name · Phone · Email

**Branch C: Architects and designers** (short)

1. Firm name and website (required)
2. Do you have a current project where WPC could be specified? Yes (then stage + location) · Not right now
3. What do you need? Multi-select: Spec sheets · CAD details · Samples · Lunch & learn presentation
4. Name · Phone · Email

**Final screens**

| Bucket | Final screen |
|---|---|
| P1 / P2 | "Thanks, [first name]. We'll call you today. Want to lock in a time now?" Calendar for a sample drop at their office or a job-site visit. |
| P3 | "Thanks! We'll send our spec package and follow up when you're ready to bid." |
| P4 | "Thanks! We'll review your account and call within one business day." |
| P5 | Spec sheets download link + "We'll be in touch." |
| Verify | Same message as P4. Internal flag only. |

## 6. Lead scoring, routing and tracking

Every submission is scored server-side into one bucket, then stored, emailed and tracked. The browser sends answers only and receives only the final-screen type.

**Pricing secrecy (hard requirement)**

- Put prices, zone minimums and thresholds in server-only config: a Vercel environment variable or a server file outside the client bundle, e.g. `/lib/server/pricing.ts` imported only by the API route.
- The scoring API route (`/api/lead`) returns `{ screen: "book" | "supply" | "options" | "waitlist" | "out_of_area" | "pro_call" | "pro_spec" }`, never a number.
- Verify by searching the built client bundle for every price value; none may appear.

**Zones** (zip → zone lookup table, server-side)

| Zone | Counties | Min. installed project | Product delivery |
|---|---|---|---|
| 1 | Miami-Dade, Broward | `[TODO]` (draft: $3,000) | `[TODO]` (draft: free) |
| 2 | Palm Beach | `[TODO]` (draft: $6,000) | `[TODO]` fee |
| 3 | Martin, St. Lucie, Okeechobee | `[TODO]` (draft: $10,000) | `[TODO]` fee or pickup |
| Out | Everything else | Not installed | Supply only, by arrangement |

**Estimated project value.** Midpoint of each size answer × unit price, summed across products. Use separate material and installed prices from config: material-only for product-only answers, installed for EFS installs. "Not sure" sizes use the middle option.

**Homeowner buckets** (first match wins, top to bottom)

| Bucket | Rule | Team action |
|---|---|---|
| D: Out of area | Zip not in zones 1–3 | No call. Auto email offering supply only. |
| R: Renter | Doesn't own the property | Email only. |
| S+: Supply + installer lead | Product only + own installer + value ≥ material minimum `[TODO]` | Call within 1 business day; flag the installer company for trade outreach. |
| S: Supply | Product only (incl. DIY) + value ≥ material minimum | Call within 1 business day to confirm specs. Quote only after the call. |
| C: Too small for distance | EFS installs + value < zone minimum | Add to the area waitlist. Offer supply only. Call when a crew is booked nearby. |
| B: Budget gap | Top of budget range < 70% of estimated value `[TODO: confirm %]` | Email alternatives (aluminum, smaller scope, financing if offered). No call unless they reply. |
| A+: Install + upsell | EFS installs + meets zone minimum + budget fits + timeline ≤ 3 months + picked add-ons | Instant alert. Call within 15 minutes. Bring add-on samples to the measurement. |
| A: Install | Same as A+ without add-ons | Instant alert. Call within 15 minutes. |
| W: Warm | Everything else in area with a fitting budget (3–6 months or researching) | Call within 24 hours, then the nurture email. |

**Pro buckets**

| Bucket | Rule | Team action |
|---|---|---|
| P1: Hot project | Developer/builder/GC + stage = permitting, under construction or finishing | Same-day call from Marcelo. Book a site meeting or sample drop within the week. |
| P2: Pipeline partner | Builds 2+ projects a year, or contractor spend ≥ $35k/month (Partner and Anchor tiers) | In-person meeting: office sample drop or a job-site visit. |
| P3: Early stage | Developer/builder in design stage, or architect with a current project | Send spec package. Calendar reminder for bid time. |
| P4: Standard trade | Contractor spend $20k–$35k/month (Standard tier) | Approve the account after a short call; pricing sheet after approval. |
| P5: Spec only | Architect, no current project | Auto email with spec sheets; quarterly check-in. |
| Verify | Website/Instagram missing or doesn't resolve, or a free email domain with no website | Team checks the company before anyone quotes. |

**Where every lead goes**

- Email to info@expressfencesolutions.com. Subject line: `[BUCKET] Name – City – Products`. Body: all answers, estimated value, zone, UTM source. A/A+/P1 also go to mbraun@expressfencesolutions.com.
- Append a row to a Google Sheet (`[TODO: sheet ID]`) with timestamp, bucket, all answers, estimated value, zone, UTM fields and a blank Status column (New · Contacted · Booked · Quoted · Won · Lost).
- Instant SMS or WhatsApp alert for A, A+ and P1 `[TODO: alert number and provider]`.
- Auto emails for B, C, D, R, P3 and P5 from info@ (copy in section 10 inputs).

**Tracking events** (GA4 + Meta pixel/CAPI + Google Ads conversion tag)

| Event | Fires when | Sent to |
|---|---|---|
| quiz_start / pro_start | First answer | GA4 |
| quiz_step | Each step (step number) | GA4 |
| lead_submitted | Any submit, with bucket | GA4 |
| QualifiedHomeownerLead | Bucket A, A+, S, S+ | Meta CAPI (server-side, dedup with pixel), Google Ads conversion |
| QualifiedProLead | Bucket P1, P2, P3, P4 | Meta CAPI, Google Ads conversion |
| click_call / click_whatsapp | Tap on call or WhatsApp | GA4, Google Ads |

Meta and Google Ads campaigns will optimize on the two Qualified events, so never fire them for D, R, B or C.

## 7. Page-by-page changes

Only the changes listed here. Everything else on each page stays as it is.

### Homepage (/)

- [ ] Hero subheadline → "WPC fencing, pergolas, cladding and container pools for South Florida's builders, contractors and homeowners. Supplied, delivered and installed." Keep the H1 "Premium WPC, built for Florida."
- [ ] Hero CTAs, in this order: "Builders & Developers" (→ /builders), "Open a Trade Account" (→ /pro?role=contractor), "Get a Home Quote" (→ Homeowner Quiz). Hero bullets: Trade pricing · Container allocation · Delivered to your job site.
- [ ] "How can we help?" cards: add a fourth card first, "Builders & developers: One partner for the whole outdoor scope" with CTA "Send your plans" (→ /builders). Then Contractors, Architects & designers, Homeowners.
- [ ] Product cards: replace the WPC Decking card with Container Pools.
- [ ] Add the trust strip under the hero and the Partners strip above "Recent installs".
- [ ] Contact section: remove the showroom block; keep phone, WhatsApp, email and the service-area text.

### New page: Builders & Developers (/builders)

Use the existing page template and components. Sections in order:

1. Hero. H1: "The outdoor package for Miami's luxury builds." Sub: "WPC fencing, gates, pergolas, cladding and container pools, supplied and installed on your build schedule. One point of contact from takeoff to handover." CTAs: "Send your plans" (→ /pro?role=developer) · "Book a sample meeting" (same form, P1/P2 calendar).
2. Trust strip.
3. "What you get" (4 items): Takeoff and package quote in 48–72 hours from your plans · Design-assist with your architect · Delivery and installation scheduled around your build · Samples brought to your office or job site.
4. Partners strip + featured case study (section 8).
5. "Built for South Florida": the four WPC climate points, rewritten as defensible claims (section 3), plus a link to spec sheets.
6. "How it works": 1. Send plans → 2. Takeoff and quote → 3. Samples and approval → 4. Container slot reserved for your project → 5. Delivery and install.
7. FAQ (5): lead times and container allocation · supply-only vs. supply + install · warranty · insurance certificates (COI on request) · service area.
8. Closing CTA: "Send your plans" + Marcelo's direct contact `[TODO: confirm phone to show]`.

SEO title: "WPC Fencing & Outdoor Packages for Luxury Builders | Express Fence Solutions" (under 65 characters if possible).

### Trade (/trade)

- [ ] Keep the three tiers (Standard, Partner, Anchor) and "How it works", with step 3 renamed from "Trial order" to "First project order".
- [ ] Replace every "Apply" CTA with "Open a trade account" → /pro?role=contractor. Redirect /trade/apply → /pro?role=contractor (301).
- [ ] Add a promise under the CTA: "Pricing sheet within one business day of approval."
- [ ] FAQ: replace the pickup answer with delivery terms: "We deliver to job sites in Miami-Dade and Broward `[TODO: delivery terms]`. Delivery to Palm Beach, Martin, St. Lucie and Okeechobee is quoted per order."
- [ ] Add a short line naming who the program is for: fence, pool and landscape contractors and general contractors, with a link to /builders for developers.

### Homeowners (/homeowners)

- [ ] Hero H1 → "Your backyard, finished." Sub: "WPC fences, gates, pergolas and outdoor living, designed and installed for South Florida homes. Free in-home measurement." Remove the showroom bullet.
- [ ] Process section: add duration and detail to each step `[TODO: EFS to confirm]`. Consult (measurement visit, about 1 hour) → Design and proposal (within `[TODO]` days, itemized) → Install (lead time, deposit structure `[TODO]`). Add: "We handle permits and HOA approval paperwork." `[TODO: confirm]`
- [ ] FAQ: remove "Outside that area? Request a quote anyway." Add: warranty, permits, HOA approval, installation timeline, financing `[TODO: only if offered]`.
- [ ] All quote CTAs open the Homeowner Quiz.

### Projects (/projects)

- [ ] Give each project card a visible caption: city + scope (e.g. "Pinecrest · WPC privacy fence + driveway gate") `[TODO: EFS to supply per photo]`. Add a "Builder project" tag and builder name where permitted.
- [ ] Add filter chips: All · Fences · Gates · Pergolas · Cladding · Builder projects.
- [ ] Packages: remove the "Concept" tag images from public view, or replace them with real installs as EFS supplies them. Until then, show only Private Oasis, which uses a real photo, and list the others as text-only options.
- [ ] Remove the #design package builder. "Customize this package" opens the Homeowner Quiz with that package preselected.
- [ ] Card CTAs: "Want this? Get a quote" → Homeowner Quiz; "Install this for your clients?" → /pro.

### Product pages (/products/\*)

- [ ] Replace the generic "approximate values based on typical WPC formulations" composition table with a real specifications table per product: board dimensions, profiles, named colors, finish, wind performance, test standards, warranty, post and hardware system `[TODO: EFS to supply from manufacturer data]`. Don't name the manufacturer.
- [ ] Add a "Download spec sheet (PDF)" button per product. PDFs go in `/public/specs/` `[TODO: files]`.
- [ ] Add 3–5 FAQs per product.
- [ ] Closing CTA keeps both paths: homeowner quiz and /pro.
- [ ] Container pools page: expand from one line to a full page: photos, sizes, what's included, how it pairs with fence and pergola, timeline `[TODO: content]`. CTA for homeowners and builders.

### New page: Why our WPC (/why-our-wpc)

- [ ] Comparison by material type, no competitor names and no prices: EFS WPC vs. standard composite vs. vinyl/PVC vs. wood vs. aluminum, compared on board density, UV/color protection, Florida heat and salt performance, maintenance, warranty and expected lifespan `[TODO: EFS to supply real values]`. Link from every product page and /homeowners.

### New page: Warranty (/warranty)

- [ ] What's covered, for how long, what isn't (e.g. DIY installation errors), how to make a claim `[TODO: terms]`. Link from the footer and product pages.

### Fence Installation Miami (/fence-installation-miami)

- [ ] Remove all Okeechobee and showroom mentions; the H2 becomes "Fence installation across Miami-Dade and Broward".
- [ ] Replace the booking form with the Homeowner Quiz.
- [ ] Add 3 real Miami projects with city captions, and an FAQ block (5 questions) with FAQ schema.
- [ ] Shorten the title to "WPC Fence Installation in Miami | Express Fence Solutions" and the meta description to under 155 characters.

### About (/about)

- [ ] Replace "Visit the showroom" with "We come to you": samples brought to your home, office or job site.
- [ ] Add years in business, licensing and insurance, team names and roles `[TODO]`, and the Partners strip.
- [ ] Fill the empty "Work with us" heading, or remove it.

### Redirects (301)

| From | To |
|---|---|
| /trade/apply | /pro?role=contractor |
| /trade/apply?trade=architect-designer | /pro?role=architect |
| /projects#design | /get-a-quote |

## 8. Partners section

A "Trusted by builders" strip and one featured case study, shown on the homepage and /builders. Build it as a data-driven component (`/data/partners.ts`) so EFS can add partners without code changes.

**Partners**

| Partner | Who they are | How EFS works with them | Website |
|---|---|---|---|
| Blanco Design + Build | Miami luxury home developer, design-build firm and general contractor (projects include Casa Kanela, Casa Flamingo, Villa Ferroni) | Ongoing partner: EFS WPC products are installed across many of his new luxury homes, and each new project he launches | blancodesignbuild.com |
| Coastal Signature Homes | Fort Myers luxury custom builder and remodeler (license CBC1269984) that renovates homes to resell or rent | EFS installs WPC products in their renovated homes to upgrade them and raise their value | coastalsignaturehomes.net |

Permission to use both companies' names and logos is confirmed.

**Strip spec**

- Heading: "Trusted by South Florida builders". Grayscale logos, color on hover, each linking to the partner's site (`rel="noopener"`, new tab). Under each logo, one short line on the relationship: Blanco, "WPC in their new luxury homes"; Coastal Signature Homes, "WPC upgrades in renovated homes".
- Logo files go in `/public/partners/`. Official files from each partner are preferred `[TODO: request SVG/PNG from both partners]`. Until they arrive:
  - **Blanco Design + Build:** download the brand icon from `https://blancodesignbuild.com/wp-content/uploads/2026/01/Blanco-B-Icon.png`, save it as `/public/partners/blanco-b-icon.png`, and show it beside the name "Blanco Design + Build" set as text. Don't use their og:image; it's a project photo, not a logo.
  - **Coastal Signature Homes:** their site has no logo image file; the brand is a text wordmark. Render "Coastal *Signature* Homes" in the site font, with "Signature" in italics to match their wordmark.
- The strip is live in production now (permission confirmed).

**Featured case study** (on /builders, and a teaser card on the homepage)

- **Blanco Design + Build (featured, on /builders):** an ongoing developer partnership across multiple new luxury homes. Show 1–2 named homes with city, scope (products), 4–6 real photos and a 1–2 sentence quote from Sebastian Blanco `[TODO: which homes, photos and approved quote]`. Headline idea: "WPC in Blanco Design + Build's new luxury homes". CTA under it: "Send your plans."
- **Coastal Signature Homes (secondary card):** the value-add angle for builders who renovate to resell or rent: WPC upgrades that raise a home's value. Show 1 project with before/after photos if available `[TODO: project, photos]`.
- On the homepage, show a teaser card for the Blanco case study linking to /builders.
- Don't write or paraphrase a partner quote. Show the quote block only when real approved text exists.

**Facts Claude Code must not invent:** specific project names, scope supplied per project, partner quotes and any project counts. The relationship lines above are confirmed by EFS and can be used as written.

## 9. SEO and technical fixes

The site and the new Google Business Profile must tell the same story: a service-area business with no public address.

- [ ] **Structured data.** One `LocalBusiness` JSON-LD block (type `HomeAndConstructionBusiness`) site-wide with name, phone (305) 967-9202, email, URL, logo and `areaServed` listing the six counties. **No street address.** Add `FAQPage` schema wherever a page has an FAQ.
- [ ] **Meta.** Unique title (≤ 60 characters) and meta description (≤ 155 characters) on every page. Remove `meta keywords`. Keep og/twitter tags, but stop copying the same description into all three.
- [ ] **Images.** Fix alt text that doesn't match the image (e.g. the teak image whose filename says black gate). Alt = product + color + setting + city when known.
- [ ] **NAP consistency.** Phone, email and service area identical in header, footer, contact sections, schema and the Google profile.
- [ ] **Sitemap and robots.** Add /builders, /pro, /why-our-wpc and /warranty to sitemap.xml. Exclude quiz thank-you states and /api routes.
- [ ] **WhatsApp links.** Keep `https://wa.me/13059679202`. Use page-specific prefilled text so the source is visible in chats, e.g. homeowner pages: "Hi! I'm interested in a project at my home." /builders: "Hi! I'm a builder and I'd like to talk about a project."
- [ ] **Performance.** The quiz must not slow first paint: load it on interaction or below the fold. Check Lighthouse mobile before and after; no category may drop.
- [ ] **Spam protection.** Keep the honeypot field and add server-side rate limiting on /api/lead.

## 10. Inputs needed from EFS

Claude Code builds everything with these as `[TODO]` placeholders. Items marked *server-only* go in environment variables, never in the repo's client code.

| Input | Used in | Notes |
|---|---|---|
| WPC fence price per linear ft, installed and material-only (*server-only*) | Scoring | Ranges are fine |
| Gate, pergola, cladding and container pool prices, installed and material-only (*server-only*) | Scoring | Per unit or per size option |
| Minimum installed project per zone (*server-only*) | Scoring | Draft: $3k / $6k / $10k |
| Minimum material-only order (*server-only*) | Scoring | |
| Budget-gap threshold (*server-only*) | Scoring | Draft: budget top < 70% of estimate |
| Delivery terms and fees by zone | /trade FAQ, quiz | |
| Sells to DIY homeowners? | Quiz Q3 | If no, remove the DIY option |
| Financing offered? | Homeowner FAQ, bucket B email | |
| Years in business, license #, insurance, project count | Trust strip, About | |
| Warranty terms | /warranty, product pages | |
| Product specs from manufacturer data + spec sheet PDFs | Product pages, /why-our-wpc | Don't name the factory |
| Partner logo files, case study projects, photos and quote (permission confirmed) | Section 8 | Blanco + Coastal Signature Homes |
| Project photo captions (city + scope) | /projects | |
| Booking calendar tool | Bucket A/A+ and P1/P2 screens | e.g. Calendly or Google Calendar booking page |
| Google Sheet ID + alert phone number | Lead routing | |
| Google Business Profile URL | Footer, rating badge | After verification |
| Auto-email copy for B, C, D, R, P3, P5 | Lead routing | Claude Code drafts; EFS approves |
| Marcelo's contact to show on /builders | /builders | |

## 11. Build order

Five phases, each shipped and checked before the next. Give Claude Code this whole brief, then one phase prompt at a time.

1. **Phase 1: Cleanup** (section 3 + Okeechobee removal on every page in section 7)
   - Prompt: "Read the EFS brief. Do Phase 1 only: the sitewide cleanup in section 3 and every Okeechobee/showroom removal in section 7. Don't touch forms yet. Report every file changed."
   - Check: a site-wide search for "Okeechobee" finds it only in service-area lists; no showroom address or directions link remains; nav order matches section 3.
2. **Phase 2: Scoring backend** (section 6)
   - Prompt: "Do Phase 2: build /api/lead with server-only pricing config, zone lookup, both bucket tables, email + Google Sheet routing and the tracking events. Use [TODO] placeholder values from env vars."
   - Check: unit tests cover every bucket rule with a sample answer set each; the built client bundle contains no price or threshold values; a test submit lands in email and the Sheet with the right bucket in the subject.
3. **Phase 3: Forms** (sections 4 and 5)
   - Prompt: "Do Phase 3: build the Homeowner Quiz and the Pro form on the Phase 2 API, replace every old form, and add the redirects in section 7."
   - Check: every quote and trade CTA on the site opens the right form; each final screen appears for its bucket; old URLs 301 correctly; the forms work on a 375 px wide phone screen.
4. **Phase 4: Pages** (section 7 remainder + section 8)
   - Prompt: "Do Phase 4: the page changes in section 7, the new /builders, /why-our-wpc and /warranty pages, and the Partners component in section 8. Leave [TODO] content visibly marked and hidden in production where the brief says so."
   - Check: each checklist item in section 7 is done or reported as blocked on a section 10 input.
5. **Phase 5: SEO and QA** (section 9)
   - Prompt: "Do Phase 5: section 9, then a full QA pass. Report Lighthouse mobile scores before and after, and list every remaining [TODO] with its file and line."
   - Check: schema validates in Google's Rich Results Test; Lighthouse mobile doesn't drop in any category; the [TODO] list matches section 10.

After launch, judge the funnel on cost per booked measurement and close rate by bucket, not cost per lead.
