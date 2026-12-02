import type { Metadata } from "next";
import { pageMeta } from "@/lib/page-meta";
import SiteShell from "@/components/funnel/SiteShell";
import Hero from "@/components/funnel/Hero";
import FactText from "@/components/funnel/FactText";
import PhoneLink from "@/components/funnel/PhoneLink";
import { robotsFor } from "@/lib/content-readiness";
import { SITE } from "@/lib/site-config";
import { WARRANTY_SECTIONS } from "@/lib/warranty-content";

export const metadata: Metadata = pageMeta({
  title: "Warranty | Express Fence Solutions",
  description: "What the Express Fence Solutions warranty covers, for how long, what it doesn't cover, and how to make a claim.",
  path: "/warranty",
  robots: robotsFor("/warranty"),
});

const body = { fontFamily: "var(--font-dm-sans)", fontSize: 16, lineHeight: 1.75, color: "var(--text-secondary)" } as const;

// Brief §7: terms are EFS-supplied (lib/warranty-content.ts); unlisted until they're in.
export default function WarrantyPage() {
  return (
    <SiteShell>
      <main>
        <Hero eyebrow="Warranty" title="Our warranty" subtitle="What's covered, for how long, and how to make a claim." />
        <section className="efs-section" style={{ background: "var(--background)" }}>
          <div style={{ maxWidth: 760, margin: "0 auto", display: "grid", gap: 40 }}>
            {WARRANTY_SECTIONS.map((s) => (
              <div key={s.title}>
                <h2 className="efs-h2" style={{ fontSize: "clamp(28px, 4vw, 38px)", marginBottom: 12 }}>
                  {s.title}
                </h2>
                <p style={body}>
                  <FactText value={s.body} />
                </p>
              </div>
            ))}
            <p style={body}>
              Questions about your warranty? Call <PhoneLink className="efs-link" style={{ fontWeight: 600 }} /> or email{" "}
              <a href={`mailto:${SITE.email}`} className="efs-link" style={{ fontWeight: 600 }}>
                {SITE.email}
              </a>
              .
            </p>
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
