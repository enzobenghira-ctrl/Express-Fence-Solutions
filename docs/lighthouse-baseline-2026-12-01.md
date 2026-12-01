# Lighthouse mobile baseline — live site, 2026-12-01

Taken before any change from the EFS optimization brief, for the Phase 5 "no category may drop" check.

- Lighthouse 13.6.0, mobile form factor, local headless Chrome, https://expressfencesolutions.com
- 3 runs per page; median shown. Re-run the "after" numbers the same way.

| Page | Perf | A11y | Best practices | SEO |
|---|---|---|---|---|
| / | 90 | 96 | 77 | 100 |
| /homeowners | 89 | 96 | 77 | 100 |
| /trade | 94 | 96 | 77 | 100 |
| /get-a-quote | 80 | 100 | 77 | 100 |
| /fence-installation-miami | 92 | 96 | 77 | 100 |
| /projects | 77 | 96 | 77 | 100 |
| /products/wpc-fencing | 84 | 96 | 77 | 100 |
| /about | 98 | 96 | 77 | 100 |

Best practices is 77 everywhere because of two audits:
- `third-party-cookies`, set by the Meta pixel and Google tags
- `inspector-issues`, which follows from the same third-party cookies

That's expected while those tags are on the site, so it isn't a regression target.
