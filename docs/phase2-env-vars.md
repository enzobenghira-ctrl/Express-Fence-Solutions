# Phase 2 — Vercel environment variables

Set these in **Vercel → express-fence-solutions → Settings → Environment Variables**.

- **Scope:** Production. Add Preview too only if you want to test scoring on preview builds.
- **Never prefix them with `NEXT_PUBLIC_`.** That would publish the values to the browser.
- **Mark the price and threshold variables "Sensitive".**
- **Redeploy** for new values to take effect.

## Prices (server-only)

Write plain numbers in US dollars. `$` and `,` are ignored. A range like `45-60` also works; the midpoint is used.

Leave a variable unset until you have the number. Until every product a customer picks has a price, that lead's value is the top of their budget range, and the team email says "estimate based on budget".

| Variable | What it is |
|---|---|
| `PRICE_FENCE_PER_FT_INSTALLED` | WPC fence, supplied and installed, per linear foot |
| `PRICE_FENCE_PER_FT_MATERIAL` | WPC fence, material only, per linear foot |
| `PRICE_GATE_PEDESTRIAN_INSTALLED` | One pedestrian/side gate, installed |
| `PRICE_GATE_PEDESTRIAN_MATERIAL` | One pedestrian/side gate, material only |
| `PRICE_GATE_DRIVEWAY_INSTALLED` | One driveway gate, installed |
| `PRICE_GATE_DRIVEWAY_MATERIAL` | One driveway gate, material only |
| `PRICE_PERGOLA_SMALL_INSTALLED` | Pergola up to 10×10 ft, installed |
| `PRICE_PERGOLA_SMALL_MATERIAL` | Pergola up to 10×10 ft, material only |
| `PRICE_PERGOLA_MEDIUM_INSTALLED` | Pergola up to 12×16 ft, installed |
| `PRICE_PERGOLA_MEDIUM_MATERIAL` | Pergola up to 12×16 ft, material only |
| `PRICE_PERGOLA_LARGE_INSTALLED` | Pergola bigger than 12×16 ft, installed |
| `PRICE_PERGOLA_LARGE_MATERIAL` | Pergola bigger than 12×16 ft, material only |
| `PRICE_CLADDING_PER_SQFT_INSTALLED` | Wall cladding, installed, per sq ft |
| `PRICE_CLADDING_PER_SQFT_MATERIAL` | Wall cladding, material only, per sq ft |
| `PRICE_CONTAINER_POOL_INSTALLED` | Container pool, installed (optional: a pool always counts as meeting the zone minimum) |
| `PRICE_CONTAINER_POOL_MATERIAL` | Container pool, material only (optional) |

## Minimums and thresholds (server-only)

| Variable | What it is | If unset |
|---|---|---|
| `MIN_INSTALLED_ZONE1` | Minimum installed project, Miami-Dade and Broward | 3000 |
| `MIN_INSTALLED_ZONE2` | Minimum installed project, Palm Beach | 6000 |
| `MIN_INSTALLED_ZONE3` | Minimum installed project, Martin, St. Lucie and Okeechobee | 10000 |
| `MIN_MATERIAL_ORDER` | Minimum material-only order for buckets S/S+ | 0 (every product-only lead is S/S+) |
| `BUDGET_GAP_RATIO` | Bucket B when the budget top is below this share of the estimate (`0.7` or `70`) | 0.7 |

## Lead routing (server-only)

| Variable | What it is | If unset |
|---|---|---|
| `GOOGLE_SHEET_ID` | The lead sheet's ID (the long part of its URL). Share the sheet with the existing `GOOGLE_SERVICE_ACCOUNT_EMAIL` as an Editor, and put the header row from `SHEET_COLUMNS` in `lib/server/sheets.ts` on row 1. | Sheet step skipped |
| `GOOGLE_SHEET_TAB` | Tab name | `Leads` |
| `LEAD_PRIORITY_CC` | Who is copied on A, A+ and P1 lead emails | `mbraun@expressfencesolutions.com` |
| `AUTO_EMAILS_ENABLED` | Set to `1` after EFS approves the draft auto-email copy in `lib/server/auto-emails.ts` | Off: no customer auto-emails |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` | Twilio account for the instant A, A+ and P1 alert | Alert skipped |
| `TWILIO_FROM` | Sending number, e.g. `+13055550123`, or `whatsapp:+14155238886` | Alert skipped |
| `LEAD_ALERT_TO` | Who gets the alert, comma-separated, e.g. `+13059679202` or `whatsapp:+13059679202` | Alert skipped |
| `LEAD_FILE_SECRET` | Optional key for the upload download links | Derived from `CRON_SECRET` |

## Google Ads conversion labels (public, so these are `NEXT_PUBLIC_`)

| Variable | What it is |
|---|---|
| `NEXT_PUBLIC_GOOGLE_ADS_LABEL_QUALIFIED_HOME` | Conversion label for QualifiedHomeownerLead |
| `NEXT_PUBLIC_GOOGLE_ADS_LABEL_QUALIFIED_PRO` | Conversion label for QualifiedProLead |
| `NEXT_PUBLIC_GOOGLE_ADS_LABEL_CLICK_CALL` | Conversion label for click_call (optional) |
| `NEXT_PUBLIC_GOOGLE_ADS_LABEL_CLICK_WHATSAPP` | Conversion label for click_whatsapp (optional) |

## Already set, reused by Phase 2

- `SMTP_*`: lead email
- `GOOGLE_SERVICE_ACCOUNT_EMAIL` and `GOOGLE_PRIVATE_KEY`: the Sheet, same service account as Calendar
- `NEXT_PUBLIC_META_PIXEL_ID` and `META_CAPI_ACCESS_TOKEN`: server-side Qualified events
- `BLOB_READ_WRITE_TOKEN`: lead storage and uploads
- `CRON_SECRET`: retry job and download-link key
