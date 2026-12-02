import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/page-meta";
import SiteShell from "@/components/funnel/SiteShell";
import Hero from "@/components/funnel/Hero";
import PhoneLink from "@/components/funnel/PhoneLink";
import { robotsFor } from "@/lib/content-readiness";
import { SITE } from "@/lib/site-config";
import { PRODUCT_WARRANTY, WARRANTY_CLAIM, WARRANTY_EXCLUSIONS } from "@/lib/warranty-content";

export const metadata: Metadata = pageMeta({
  title: "WPC Manufacturer Warranty | Express Fence Solutions",
  description: "Manufacturer warranties on our WPC fence boards, pergolas and decking: what's covered, what isn't, and how we handle a claim for you.",
  path: "/warranty",
  robots: robotsFor("/warranty"),
});

const body = { fontFamily: "var(--font-dm-sans)", fontSize: 16, lineHeight: 1.75, color: "var(--text-secondary)" } as const;
const h2 = { fontSize: "clamp(28px, 4vw, 38px)", marginBottom: 12 } as const;

// Wording and owner rules live in lib/warranty-content.ts.
export default function WarrantyPage() {
  return (
    <SiteShell>
      <main>
        <Hero eyebrow="Warranty" title="Manufacturer warranty" subtitle="Our WPC fence boards, pergolas and decking are backed by manufacturer warranties. Here's what's covered and how to claim." />
        <section className="efs-section" style={{ background: "var(--background)" }}>
          <div style={{ maxWidth: 760, margin: "0 auto", display: "grid", gap: 40 }}>
            <div>
              <h2 className="efs-h2" style={h2}>
                What's covered
              </h2>
              <ul style={{ ...body, listStyle: "none", display: "grid", gap: 16 }}>
                {Object.entries(PRODUCT_WARRANTY).map(([slug, w]) => (
                  <li key={slug}>
                    <Link href={`/products/${slug}`} className="efs-link" style={{ fontWeight: 700, color: "var(--dark)" }}>
                      {w.name}
                    </Link>
                    : {w.terms}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="efs-h2" style={h2}>
                What isn't covered
              </h2>
              <p style={body}>{WARRANTY_EXCLUSIONS}</p>
            </div>
            <div>
              <h2 className="efs-h2" style={h2}>
                How to make a claim
              </h2>
              <p style={body}>{WARRANTY_CLAIM}</p>
              <p style={{ ...body, marginTop: 12 }}>
                Call <PhoneLink className="efs-link" style={{ fontWeight: 600 }} /> or email{" "}
                <a href={`mailto:${SITE.email}`} className="efs-link" style={{ fontWeight: 600 }}>
                  {SITE.email}
                </a>
                .
              </p>
            </div>
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
