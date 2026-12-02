import type { Metadata } from "next";
import { pageMeta } from "@/lib/page-meta";
import Link from "next/link";
import { Check } from "lucide-react";
import SiteShell from "@/components/funnel/SiteShell";
import Hero from "@/components/funnel/Hero";
import TrustStrip from "@/components/funnel/TrustStrip";
import PartnersStrip from "@/components/funnel/PartnersStrip";
import { CaseStudyTeaser } from "@/components/funnel/CaseStudy";
import { FEATURED_CASE_STUDY } from "@/content/partners";
import FunnelSplit from "@/components/funnel/FunnelSplit";
import FeatureGrid from "@/components/funnel/FeatureGrid";
import SpecTable from "@/components/funnel/SpecTable";
import ProjectGallery from "@/components/funnel/ProjectGallery";
import { isPageReady } from "@/lib/content-readiness";
import { productsData } from "@/lib/products-data";
import FunnelButton from "@/components/funnel/FunnelButton";
import HomeContact from "@/components/funnel/HomeContact";
import Products from "@/components/sections/Products";
import Testimonials from "@/components/sections/Testimonials";
import { isVisible, todo } from "@/lib/facts";
import { TRUST_WARRANTY } from "@/lib/warranty-content";
import { WHY_WPC_FLORIDA } from "@/lib/home-content";
import { FUNNEL_ENTRY, SITE } from "@/lib/site-config";
import { HOME_TRADE_REASONS } from "@/lib/trade-content";

export const metadata: Metadata = pageMeta({
  title: "Premium WPC Outdoor Systems | Express Fence Solutions",
  description: "Premium WPC fences, gates, pergolas, cladding and container pools for South Florida builders, contractors and homeowners. Supplied and installed.",
  path: "/",
  image: { url: "/images/fence-light-grey-decorative-patio.webp", alt: "Light grey WPC fence with a decorative top panel around a patio lounge" },
});

const HOME_GRID = ["wpc-fencing", "wpc-pergolas", "wpc-cladding", "container-pools", "gates"];

const CERTIFICATIONS = todo("certifications / Florida Product Approval");

const QUALITY_PROOF = [
  { label: "Composition", value: todo("composition from the supplier spec sheet") },
  { label: "Warranty", value: `${TRUST_WARRANTY}; 10 years (hollow) or 15 years (solid) on WPC decking` },
  { label: "Certifications", value: CERTIFICATIONS },
  // Owner decision 2026-12-02: never name the manufacturer on the site.
];

// Shared page: its one job is routing each visitor into the right funnel.
export default function Home() {
  return (
    <SiteShell transparentHeader>
      <main>
        <Hero
          title="Premium WPC, built for Florida."
          subtitle="WPC fencing, pergolas, cladding and container pools for South Florida's builders, contractors and homeowners. Supplied, delivered and installed."
          image={{ src: "/images/fence-light-grey-decorative-patio.webp", alt: "Light grey WPC fence with a decorative laser-cut top panel around a patio lounge" }}
          // Owner decision 2026-12-01: one primary, one secondary (overrides the brief's three CTAs).
          primary={{ label: "Get a Home Quote", href: FUNNEL_ENTRY.homeQuote, funnel: "home" }}
          secondary={{ label: "Builders & Contractors", href: "/builders", funnel: "trade" }}
          trustItems={["Trade pricing", "Samples brought to you", "Delivered to your job site"]}
        />
        {/* Brief §3 trust strip, under the hero. */}
        <TrustStrip />

        <FunnelSplit
          id="choose-your-path"
          eyebrow="Choose your path"
          title="How can we help?"
          // Brief §7: Builders first, then Contractors, Architects & designers, Homeowners.
          paths={[
            {
              audience: "Builders & developers",
              title: "One partner for the whole outdoor scope",
              text: "Fencing, gates, pergolas, cladding and container pools, supplied and installed on your build schedule.",
              cta: { label: "Send your plans", href: "/builders", funnel: "trade" },
              featured: true,
            },
            {
              audience: "Contractors",
              title: "Supply for your crews",
              text: "Trade pricing, samples and delivery to your job site.",
              cta: { label: "Open a Trade Account", href: FUNNEL_ENTRY.tradeHub, funnel: "trade" },
            },
            {
              audience: "Architects & designers",
              title: "Specify WPC",
              text: "Spec sheets and install guides for your drawings and specs.",
              // Until spec sheets are uploaded, architects go to the Pro form's architect branch.
              cta: isPageReady("/trade/spec-kit")
                ? { label: "Get the spec kit", href: "/trade/spec-kit", funnel: "trade" }
                : { label: "Get spec support", href: FUNNEL_ENTRY.architect, funnel: "trade" },
            },
            {
              audience: "Homeowners",
              title: "Designed and installed for you",
              text: "Fences, gates, pergolas and outdoor living, from a free in-home measurement to the finished install.",
              cta: { label: "Get a Home Quote", href: FUNNEL_ENTRY.homeQuote, funnel: "home" },
            },
          ]}
        />

        <Products
          // Brief §7: Container Pools takes WPC Decking's card (decking stays live at /products/wpc-decking).
          products={HOME_GRID.map((slug) => productsData.find((p) => p.slug === slug)!)
            .map(({ slug, num, name, tagline, image, alt, bg, desc }) => ({ slug, num, name, tagline, image, alt, bg, desc }))}
          moreLinks={[
            { label: "Aluminum fences", href: "/products/aluminum-fences" },
            { label: "Aluminum gates", href: "/products/aluminum-gates" },
            { label: "Aluminum pergolas", href: "/products/aluminum-pergolas" },
            { label: "Outdoor living packages", href: "/projects#packages" },
          ].filter((l) => isPageReady(l.href))}
          showAluminumLink
        />

        <FeatureGrid eyebrow="Why our WPC" title="Made for Florida's heat, humidity and salt air" items={WHY_WPC_FLORIDA} />
        {/* The section's point is proof: it appears once certifications are in, not for the warranty alone. */}
        {isVisible(CERTIFICATIONS) && (
          <section className="efs-section" style={{ background: "var(--surface)", paddingTop: 0 }}>
            <div style={{ maxWidth: 820, margin: "0 auto" }}>
              <SpecTable title="Quality you can check" caption="Express Fence Solutions WPC quality details" rows={QUALITY_PROOF} />
            </div>
          </section>
        )}

        <section className="efs-section" style={{ background: "var(--dark)" }}>
          <div className="efs-container" style={{ display: "grid", gap: 32, gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", alignItems: "center" }}>
            <div>
              <span className="efs-eyebrow efs-eyebrow--on-dark">Trade Program</span>
              <h2 className="efs-h2" style={{ color: "var(--white)", marginBottom: 20 }}>
                Supply that keeps your jobs moving
              </h2>
              <FunnelButton href={FUNNEL_ENTRY.tradeHub} funnel="trade" variant="light">
                Open a Trade Account
              </FunnelButton>
            </div>
            <ul style={{ listStyle: "none", display: "grid", gap: 18 }}>
              {HOME_TRADE_REASONS.map((r) => (
                <li key={r.title} style={{ display: "flex", gap: 12 }}>
                  <Check size={18} aria-hidden style={{ color: "var(--accent)", flexShrink: 0, marginTop: 3 }} />
                  <p style={{ fontFamily: "var(--font-dm-sans)", fontSize: 15, lineHeight: 1.6, color: "rgba(250,250,247,0.85)" }}>
                    <strong style={{ color: "var(--white)" }}>{r.title}.</strong> {r.text}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Brief §7/§8: Partners strip above "Recent installs", plus the Blanco case-study teaser. */}
        <PartnersStrip background="surface" proofVideo />
        <CaseStudyTeaser study={FEATURED_CASE_STUDY} />
        <ProjectGallery eyebrow="Real projects" title="Recent installs" />
        <div style={{ textAlign: "center", marginTop: -60, paddingBottom: 60 }}>
          <Link href="/projects" className="efs-link" style={{ fontFamily: "var(--font-dm-sans)", fontWeight: 600, color: "var(--accent-text)" }}>
            See more projects →
          </Link>
        </div>

        <Testimonials audience="all" />


        <HomeContact />
      </main>
    </SiteShell>
  );
}
