import type { Metadata } from "next";
import { pageMeta } from "@/lib/page-meta";
import SiteShell from "@/components/funnel/SiteShell";
import Hero from "@/components/funnel/Hero";
import FactText from "@/components/funnel/FactText";
import FunnelButton from "@/components/funnel/FunnelButton";
import { robotsFor } from "@/lib/content-readiness";
import { FUNNEL_ENTRY, SITE } from "@/lib/site-config";
import { COMPARISON, CRITERIA, MATERIALS } from "@/lib/wpc-comparison";

export const metadata: Metadata = pageMeta({
  title: "Why Our WPC | Express Fence Solutions",
  description: "How EFS WPC compares with standard composite, vinyl/PVC, wood and aluminum in South Florida's heat, humidity and salt air.",
  path: "/why-our-wpc",
  robots: robotsFor("/why-our-wpc"),
});

const cellStyle = { padding: "12px 14px", borderBottom: "1px solid var(--border)", fontFamily: "var(--font-dm-sans)", fontSize: 14, verticalAlign: "top" } as const;

// Brief §7: comparison by material type, no competitor names and no prices. Values are
// EFS-supplied (lib/wpc-comparison.ts); the page is unlisted until they're all in.
export default function WhyOurWpcPage() {
  return (
    <SiteShell>
      <main>
        <Hero eyebrow="Why our WPC" title="How our WPC compares" subtitle="Material by material, for South Florida's heat, humidity and salt air." />
        <section className="efs-section" style={{ background: "var(--background)" }}>
          <div className="efs-container" style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", minWidth: 760, borderCollapse: "collapse", background: "var(--white)", border: "1px solid var(--border)", borderRadius: 12 }}>
              <caption className="sr-only">WPC compared with other fence and outdoor materials</caption>
              <thead>
                <tr>
                  <th scope="col" style={{ ...cellStyle, textAlign: "left" }} />
                  {MATERIALS.map((m) => (
                    <th key={m} scope="col" style={{ ...cellStyle, textAlign: "left", fontWeight: 700, color: m === "EFS WPC" ? "var(--accent-text)" : "var(--dark)" }}>
                      {m}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {CRITERIA.map((c) => (
                  <tr key={c}>
                    <th scope="row" style={{ ...cellStyle, textAlign: "left", fontWeight: 600, color: "var(--dark)" }}>
                      {c}
                    </th>
                    {COMPARISON[c].map((v, i) => (
                      <td key={i} style={{ ...cellStyle, color: "var(--text-secondary)" }}>
                        <FactText value={v} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section className="efs-section" style={{ background: "var(--surface)", textAlign: "center" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center" }}>
            <FunnelButton href={FUNNEL_ENTRY.homeQuote} funnel="home">
              Get a Home Quote
            </FunnelButton>
            <FunnelButton href={FUNNEL_ENTRY.pro} funnel="trade" variant="secondary">
              For builders &amp; contractors
            </FunnelButton>
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
