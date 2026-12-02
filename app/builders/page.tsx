import type { Metadata } from "next";
import { pageMeta } from "@/lib/page-meta";
import Link from "next/link";
import SiteShell from "@/components/funnel/SiteShell";
import Hero from "@/components/funnel/Hero";
import TrustStrip from "@/components/funnel/TrustStrip";
import FeatureGrid from "@/components/funnel/FeatureGrid";
import PartnersStrip from "@/components/funnel/PartnersStrip";
import { CaseStudyCard } from "@/components/funnel/CaseStudy";
import ProcessSteps from "@/components/funnel/ProcessSteps";
import FAQ from "@/components/funnel/FAQ";
import FunnelButton from "@/components/funnel/FunnelButton";
import FactText, { TodoNote } from "@/components/funnel/FactText";
import { FEATURED_CASE_STUDY, SECONDARY_CASE_STUDY } from "@/content/partners";
import { BUILDER_BENEFITS, BUILDER_FAQS, BUILDER_STEPS, MARCELO_CONTACT } from "@/lib/builders-content";
import { isPageReady } from "@/lib/content-readiness";
import { SHOW_TODOS, isVisible } from "@/lib/facts";
import { WHY_WPC_FLORIDA } from "@/lib/home-content";
import { FUNNEL_ENTRY, SITE } from "@/lib/site-config";

export const metadata: Metadata = pageMeta({
  title: "Luxury Builder WPC Packages | Express Fence Solutions",
  description: "WPC fencing, gates, pergolas, cladding and container pools for Miami's luxury builds, supplied and installed on your schedule. Send your plans.",
  path: "/builders",
  image: { url: "/images/fence-black-modern-home.jpg", alt: "Black horizontal WPC fence at a modern South Florida home" },
});

const SEND_PLANS = { label: "Send your plans", href: FUNNEL_ENTRY.builderPlans, funnel: "trade" as const };

// Brief §7, sections in order: hero, trust strip, what you get, partners + case study,
// built for South Florida, how it works, FAQ, closing CTA.
export default function BuildersPage() {
  return (
    <SiteShell mobileBar="trade" proHref={FUNNEL_ENTRY.builderPlans}>
      <main>
        <Hero
          eyebrow="Builders & developers"
          title="The outdoor package for Miami's luxury builds."
          subtitle="WPC fencing, gates, pergolas, cladding and container pools, supplied and installed on your build schedule. One point of contact from takeoff to handover."
          image={{ src: "/images/fence-black-modern-home.jpg", alt: "Black horizontal WPC fence at a modern South Florida home" }}
          primary={SEND_PLANS}
          // Same Pro form; P1/P2 builders get the calendar for a sample meeting on the final screen.
          secondary={{ label: "Book a sample meeting", href: FUNNEL_ENTRY.builderPlans, funnel: "trade" }}
          // Owner request: a clear path near the top for contractors who only want supply.
          note={
            <>
              Contractor who only needs supply?{" "}
              <Link href={FUNNEL_ENTRY.tradeHub} className="efs-link">
                See our trade program →
              </Link>
            </>
          }
        />
        <TrustStrip />

        <FeatureGrid eyebrow="What you get" title="One partner for the whole outdoor scope" items={BUILDER_BENEFITS} background="background" />

        <PartnersStrip background="surface" proofVideo />
        <section className="efs-section" style={{ background: "var(--surface)", paddingTop: 0 }}>
          <div className="efs-container" style={{ display: "grid", gap: 24, maxWidth: 980 }}>
            <CaseStudyCard study={FEATURED_CASE_STUDY} featured />
            <CaseStudyCard study={SECONDARY_CASE_STUDY} />
          </div>
        </section>

        <FeatureGrid eyebrow="Built for South Florida" title="Made for heat, humidity and salt air" items={WHY_WPC_FLORIDA} background="background" />
        <div style={{ textAlign: "center", marginTop: -48, paddingBottom: 56 }}>
          {isPageReady("/trade/spec-kit") ? (
            <Link href="/trade/spec-kit" className="efs-link" style={{ fontFamily: "var(--font-dm-sans)", fontWeight: 600, color: "var(--accent-text)" }}>
              Get the spec sheets →
            </Link>
          ) : (
            SHOW_TODOS && <TodoNote>spec sheets link (appears once spec sheet PDFs are uploaded)</TodoNote>
          )}
        </div>

        <ProcessSteps eyebrow="How it works" title="From plans to handover" steps={BUILDER_STEPS} />
        <FAQ eyebrow="Builder FAQ" items={BUILDER_FAQS} />

        <section className="efs-section" style={{ background: "var(--dark)", textAlign: "center" }}>
          <h2 className="efs-h2" style={{ color: "var(--white)", marginBottom: 20 }}>
            Ready to price your outdoor package?
          </h2>
          <FunnelButton href={SEND_PLANS.href} funnel="trade" variant="light">
            {SEND_PLANS.label}
          </FunnelButton>
          {isVisible(MARCELO_CONTACT) && (
            <p style={{ fontFamily: "var(--font-dm-sans)", fontSize: 15, color: "rgba(250,250,247,0.85)", marginTop: 18 }}>
              <FactText value={MARCELO_CONTACT} />
            </p>
          )}
        </section>
      </main>
    </SiteShell>
  );
}
