import type { Metadata } from "next";
import { pageMeta } from "@/lib/page-meta";
import SiteShell from "@/components/funnel/SiteShell";
import Hero from "@/components/funnel/Hero";
import FunnelSplit from "@/components/funnel/FunnelSplit";
import PhoneLink from "@/components/funnel/PhoneLink";
import { TodoNote } from "@/components/funnel/FactText";
import { SHOW_TODOS, todo, visibleFacts } from "@/lib/facts";
import FactText from "@/components/funnel/FactText";
import PartnersStrip from "@/components/funnel/PartnersStrip";
import { FUNNEL_ENTRY, SITE } from "@/lib/site-config";

export const metadata: Metadata = pageMeta({
  title: "About Our Family Business | Express Fence Solutions",
  description: "Express Fence Solutions is a family-owned WPC supplier and installer serving Miami-Dade, Broward, Palm Beach, Martin, St. Lucie and Okeechobee counties.",
  path: "/about",
});

// Brief §7 About: years in business, licensing and insurance, team names and roles — [TODO].
const COMPANY_FACTS = [
  todo("years in business"),
  todo("license # and insurance (e.g. 'Licensed and insured — Lic. #…')"),
];
const TEAM = [todo("team names and roles, e.g. 'Marcelo — co-owner'")];

const body = { fontFamily: "var(--font-dm-sans)", fontSize: 16, lineHeight: 1.75, color: "var(--text-secondary)" } as const;
const h2 = { fontSize: "clamp(30px, 4vw, 42px)", marginBottom: 16 } as const;

// Shared page: the trust story (family, we come to you), then both funnels.
export default function AboutPage() {
  return (
    <SiteShell>
      <main>
        <Hero
          eyebrow="About us"
          title="A family business built around WPC"
          subtitle="We supply premium WPC to contractors and design and install it for homeowners across South Florida."
        />

        <section className="efs-section" style={{ background: "var(--background)" }}>
          <div style={{ maxWidth: 760, margin: "0 auto", display: "grid", gap: 56 }}>
            {/* Owner story: section appears on previews as a TODO; omitted in production until written. */}
            {SHOW_TODOS && (
              <div>
                <h2 className="efs-h2" style={h2}>
                  Our story
                </h2>
                <p style={body}>
                  <TodoNote>owner story — how the family started Express Fence Solutions and why WPC</TodoNote>
                </p>
              </div>
            )}

            <div>
              {/* Brief §7 About: "Visit the showroom" → "We come to you". */}
              <h2 className="efs-h2" style={h2}>
                We come to you
              </h2>
              <p style={body}>
                Samples brought to your home, office or job site, anywhere across {SITE.serviceArea}.
              </p>
              <p style={{ ...body, marginTop: 12 }}>
                Call <PhoneLink className="efs-link" style={{ fontWeight: 600 }} />
              </p>
            </div>

            {visibleFacts([...COMPANY_FACTS, ...TEAM]).length > 0 && (
              <div>
                <h2 className="efs-h2" style={h2}>
                  The company and the team
                </h2>
                <ul style={{ ...body, listStyle: "none", display: "grid", gap: 8 }}>
                  {visibleFacts([...COMPANY_FACTS, ...TEAM]).map((f, i) => (
                    <li key={i}>
                      <FactText value={f} />
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <h2 className="efs-h2" style={h2}>
                Stock you can count on
              </h2>
              <p style={body}>In-stock items ship now, delivered to your job site.</p>
            </div>
          </div>
        </section>

        <PartnersStrip background="surface" />

        <FunnelSplit
          eyebrow="Work with us"
          title="Where would you like to start?"
          paths={[
            {
              audience: "Builders & developers",
              title: "Send your plans",
              text: "One partner for the whole outdoor scope, on your build schedule.",
              cta: { label: "Send your plans", href: "/builders", funnel: "trade" },
            },
            {
              audience: "Homeowners",
              title: "Plan your project",
              text: "A free consultation, a detailed proposal and a professional install.",
              cta: { label: "Get a Home Quote", href: FUNNEL_ENTRY.homeQuote, funnel: "home" },
              featured: true,
            },
            {
              audience: "Contractors",
              title: "Open a trade account",
              text: "Trade pricing, samples and delivery to your job site.",
              cta: { label: "Open a Trade Account", href: FUNNEL_ENTRY.tradeHub, funnel: "trade" },
            },
          ]}
        />
      </main>
    </SiteShell>
  );
}
