import type { Metadata } from "next";
import { pageMeta } from "@/lib/page-meta";
import { Check } from "lucide-react";
import SiteShell from "@/components/funnel/SiteShell";
import SectionTabs from "@/components/funnel/SectionTabs";
import Hero from "@/components/funnel/Hero";
import HashRedirect from "@/components/forms/HashRedirect";
import FunnelImage from "@/components/funnel/FunnelImage";
import FactText, { TodoNote } from "@/components/funnel/FactText";
import { SHOW_TODOS, isVisible } from "@/lib/facts";
import ProjectFilterChips, { type Chip } from "@/components/funnel/ProjectFilterChips";
import { REAL_INSTALL_PHOTOS } from "@/lib/images";
import FunnelLink from "@/components/funnel/FunnelLink";
import { PROJECTS } from "@/lib/projects-data";
import { PACKAGE_COMPONENTS, PACKAGES } from "@/content/packages";
import { VISIBLE_PACKAGES, packageIsAvailable } from "@/lib/forms/package";
import { FUNNEL_ENTRY, SITE } from "@/lib/site-config";

export const metadata: Metadata = pageMeta({
  title: "Projects & Outdoor Living Packages | Express Fence Solutions",
  description: "Real WPC fence, gate, deck and pergola projects across South Florida, plus outdoor living packages to start your own project from.",
  path: "/projects",
});

const linkStyle = { fontFamily: "var(--font-dm-sans)", fontSize: 14, fontWeight: 600, color: "var(--accent-text)" } as const;
const bodyText = { fontFamily: "var(--font-dm-sans)", fontSize: 15, lineHeight: 1.6, color: "var(--text-secondary)" } as const;

// Brief §7: the #design package builder is gone; "Customize this package" opens the
// Homeowner Quiz with the package preselected, and old #design links go to /get-a-quote.
const TABS = [
  { id: "projects", label: "Recent Projects" },
  { id: "packages", label: "Outdoor Living Packages" },
];

// Card product label → the quiz's ?product= preselect.
const QUIZ_PRODUCT: Record<string, string> = {
  "WPC Fence": "fence",
  "WPC Fence and Gate": "fence",
  "WPC Gate": "gate",
  "WPC Pergola": "pergola",
  "WPC Pergola and Deck": "pergola",
};
// Brief §7 chips; a category with no projects yet is left out until it has one.
const CHIP_LABELS: Chip[] = [
  { id: "fences", label: "Fences" },
  { id: "gates", label: "Gates" },
  { id: "pergolas", label: "Pergolas" },
  { id: "cladding", label: "Cladding" },
  { id: "builder", label: "Builder projects" },
];
const CHIPS: Chip[] = [{ id: "all", label: "All" }, ...CHIP_LABELS.filter((c) => PROJECTS.some((p) => p.categories.includes(c.id as never)))];

// Brief §7: package cards show an image only when it's a real install photo (today: Private
// Oasis); the others are text-only until EFS supplies real photos.
const REAL_SRCS = new Set(REAL_INSTALL_PHOTOS.map((p) => p.src));

const quoteHref = (product: string) => (QUIZ_PRODUCT[product] ? `${FUNNEL_ENTRY.homeQuote}?product=${QUIZ_PRODUCT[product]}` : FUNNEL_ENTRY.homeQuote);

const unavailableParts = (slug: string) =>
  PACKAGES.find((p) => p.slug === slug)!
    .includes.filter((i) => i.component && !PACKAGE_COMPONENTS.find((c) => c.id === i.component)?.available)
    .map((i) => i.label);

// Shared page: proof, with each project ending in the matching funnel.
export default function ProjectsPage() {
  return (
    <SiteShell>
      <main>
        <Hero
          eyebrow="Projects"
          title="Real installs, real homes"
          subtitle="Recent WPC projects — every project photo is a real job — and outdoor living packages you can make your own."
          video={{
            poster: "/videos/projects-hero-poster.webp",
            desktop: { webm: "/videos/projects-hero-1080.webm", mp4: "/videos/projects-hero-1080.mp4" },
            mobile: { webm: "/videos/projects-hero-720.webm", mp4: "/videos/projects-hero-720.mp4" },
          }}
        />
        <HashRedirect hash="#design" to={FUNNEL_ENTRY.homeQuote} />
        <SectionTabs items={TABS} />
        <section id="projects" className="efs-section efs-tab-target" style={{ background: "var(--background)" }}>
          <div className="efs-container" style={{ textAlign: "center", marginBottom: 40 }}>
            <span className="efs-eyebrow">Recent projects</span>
            <h2 className="efs-h2">Recent installs</h2>
          </div>
          <div className="efs-container">
            <ProjectFilterChips chips={CHIPS} gridId="project-grid" />
          </div>
          <div id="project-grid" data-filter="all" className="efs-container efs-proj-grid">
            {PROJECTS.map((p) => (
              <article key={p.photo.src} data-cats={p.categories.join(" ")} style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 14, overflow: "hidden" }}>
                <div style={{ position: "relative", aspectRatio: "4 / 3" }}>
                  <FunnelImage src={p.photo.src} alt={p.photo.alt} fill sizes="(max-width: 768px) 100vw, 33vw" style={{ objectFit: "cover" }} />
                </div>
                <div style={{ padding: "22px 22px 24px", display: "grid", gap: 8 }}>
                  {p.builder ? (
                    <span className="efs-eyebrow" style={{ marginBottom: 0 }}>
                      Builder project · {p.builder}
                    </span>
                  ) : (
                    (p.tag || SHOW_TODOS) && (
                      <span className="efs-eyebrow" style={{ marginBottom: 0 }}>
                        {p.tag ?? <TodoNote>Residential, Trade or Builder project (and builder name, if permitted)</TodoNote>}
                      </span>
                    )
                  )}
                  {/* Brief §7 caption: "City · scope". The city waits on EFS, so production shows the scope alone. */}
                  <h2 style={{ fontFamily: "var(--font-dm-sans)", fontSize: 18, fontWeight: 700, color: "var(--dark)" }}>
                    {isVisible(p.city) && (
                      <>
                        <FactText value={p.city} /> ·{" "}
                      </>
                    )}
                    {p.product}
                  </h2>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 18px", marginTop: 6 }}>
                    {p.tag !== "Trade" && (
                      <FunnelLink href={quoteHref(p.product)} funnel="home" style={linkStyle}>
                        Want this? Get a Quote →
                      </FunnelLink>
                    )}
                    {p.tag !== "Residential" && (
                      <FunnelLink href={FUNNEL_ENTRY.pro} funnel="trade" style={linkStyle}>
                        Install this for your clients? →
                      </FunnelLink>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="packages" className="efs-section efs-tab-target" style={{ background: "var(--surface)" }}>
          <div className="efs-container">
            <div style={{ textAlign: "center", maxWidth: 640, margin: "0 auto 40px" }}>
              <span className="efs-eyebrow">Outdoor living packages</span>
              <h2 className="efs-h2" style={{ marginBottom: 14 }}>
                Start from a package
              </h2>
              <p style={bodyText}>Parts that work well together, designed and installed as one project. Pick one to customize, or tell us about your own mix.</p>
            </div>
            <div className="efs-pkg-grid">
              {VISIBLE_PACKAGES.map((p) => (
                <article key={p.slug} className="efs-pkg-card">
                  {REAL_SRCS.has(p.image.src) && (
                    <div style={{ position: "relative", aspectRatio: "4 / 3" }}>
                      <FunnelImage src={p.image.src} alt={p.image.alt} fill sizes="(max-width: 768px) 100vw, 33vw" style={{ objectFit: "cover" }} />
                    </div>
                  )}
                  <div style={{ padding: "22px 22px 24px", display: "flex", flexDirection: "column", gap: 12, flex: 1 }}>
                    <h3 style={{ fontFamily: "var(--font-cormorant)", fontStyle: "italic", fontWeight: 400, fontSize: 30, lineHeight: 1.1, color: "var(--dark)" }}>
                      {p.name}
                    </h3>
                    <p style={bodyText}>{p.description}</p>
                    <p style={{ ...bodyText, fontSize: 14, color: "var(--dark)" }}>
                      <strong>Ideal for:</strong> {p.idealFor}
                    </p>
                    <ul aria-label={`Included in ${p.name}`}>
                      {p.includes.map((i) => (
                        <li key={i.label}>
                          <Check size={16} aria-hidden style={{ color: "var(--accent)", flexShrink: 0, marginTop: 3 }} />
                          {i.label}
                        </li>
                      ))}
                    </ul>
                    {!packageIsAvailable(p) && <TodoNote>{`hidden in production until confirmed: ${unavailableParts(p.slug).join(", ")}`}</TodoNote>}
                    <div style={{ marginTop: "auto", paddingTop: 8 }}>
                      <a href={`${FUNNEL_ENTRY.homeQuote}?package=${p.slug}`} className="efs-btn efs-btn--secondary efs-btn--sm" aria-label={`Customize the ${p.name} package`}>
                        Customize this package
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

      </main>
    </SiteShell>
  );
}
