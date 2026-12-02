import FactText from "@/components/funnel/FactText";
import FunnelImage from "@/components/funnel/FunnelImage";
import FAQ, { type FAQItem } from "@/components/funnel/FAQ";
import { isVisible, todo } from "@/lib/facts";
import { REAL_INSTALL_PHOTOS } from "@/lib/images";
import { SITE } from "@/lib/site-config";

// Brief §7 Fence Installation Miami: "Add 3 real Miami projects with city captions". These
// are real EFS fence installs; their cities aren't confirmed yet, so the caption's city is a
// {{TODO}} and the heading doesn't claim Miami until EFS names a Miami project per photo.
const FENCE_PROJECTS = [
  { src: "/images/fence-black-pool-patio.jpg", scope: "WPC privacy fence", city: todo("city of this fence project (Miami-area)") },
  { src: "/images/fence-light-grey-white-frame-turf.jpg", scope: "WPC privacy fence", city: todo("city of this fence project (Miami-area)") },
  { src: "/images/fence-dark-brown-garden-path.jpg", scope: "WPC privacy fence", city: todo("city of this fence project (Miami-area)") },
].map((p) => ({ ...p, alt: REAL_INSTALL_PHOTOS.find((r) => r.src === p.src)?.alt ?? p.scope }));

const FENCE_FAQS: FAQItem[] = [
  {
    question: "How much does a WPC fence cost?",
    answer: "Every fence is quoted after a free in-home measurement, based on its length, height, style and your site. We don't publish prices online.",
  },
  { question: "Which areas do you serve?", answer: `We install fences across ${SITE.serviceArea}.` },
  {
    question: "How do I maintain a WPC fence?",
    answer: "No painting or sealing required. Low maintenance: an occasional rinse with a hose keeps it clean.",
  },
  { question: "How long does installation take?", answer: todo("typical fence installation time") },
  { question: "Do you handle permits and HOA approval?", answer: todo("permits and HOA approval: what EFS handles") },
];

export default function FenceMiamiProjects() {
  return (
    <>
      <section className="efs-section" style={{ background: "var(--surface)" }}>
        <div className="efs-container" style={{ textAlign: "center", marginBottom: 32 }}>
          <span className="efs-eyebrow">Real projects</span>
          <h2 className="efs-h2">Recent fence installs</h2>
        </div>
        <div className="efs-container efs-proj-grid">
          {FENCE_PROJECTS.map((p) => (
            <figure key={p.src} style={{ background: "var(--white)", border: "1px solid var(--border)", borderRadius: 14, overflow: "hidden" }}>
              <div style={{ position: "relative", aspectRatio: "4 / 3" }}>
                <FunnelImage src={p.src} alt={p.alt} fill sizes="(max-width: 768px) 100vw, 33vw" style={{ objectFit: "cover" }} />
              </div>
              <figcaption style={{ padding: "16px 18px", fontFamily: "var(--font-dm-sans)", fontSize: 16, fontWeight: 700, color: "var(--dark)" }}>
                {isVisible(p.city) && (
                  <>
                    <FactText value={p.city} /> ·{" "}
                  </>
                )}
                {p.scope}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
      <FAQ eyebrow="Questions" title="Fence installation FAQ" items={FENCE_FAQS} />
    </>
  );
}
