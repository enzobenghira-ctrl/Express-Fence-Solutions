import Link from "next/link";
import FactText from "@/components/funnel/FactText";
import FunnelButton from "@/components/funnel/FunnelButton";
import FunnelImage from "@/components/funnel/FunnelImage";
import { partnerBySlug, type CaseStudy } from "@/content/partners";
import { isVisible } from "@/lib/facts";
import { FUNNEL_ENTRY } from "@/lib/site-config";

const body = { fontFamily: "var(--font-dm-sans)", fontSize: 16, lineHeight: 1.65, color: "var(--text-secondary)" } as const;

/**
 * Partner case study (brief §8). Unconfirmed parts (named homes, photos) show as {{TODO}} on
 * previews and are left out in production; the quote block appears only with approved text.
 */
export function CaseStudyCard({ study, featured = false }: { study: CaseStudy; featured?: boolean }) {
  const partner = partnerBySlug(study.partner);
  return (
    <article className="efs-case-study" data-featured={featured || undefined}>
      <span className="efs-eyebrow">{featured ? "Featured partner" : "Partner"}</span>
      <h3 className="efs-h2" style={{ fontSize: featured ? "clamp(30px, 4vw, 42px)" : 28, marginBottom: 14 }}>
        {study.headline}
      </h3>
      <p style={body}>{study.summary}</p>
      {isVisible(study.homes) && (
        <p style={{ ...body, marginTop: 12 }}>
          <FactText value={study.homes} />
        </p>
      )}
      {study.photos.length > 0 ? (
        <div className="efs-case-photos">
          {study.photos.map((ph) => (
            <div key={ph.src} style={{ position: "relative", aspectRatio: "4 / 3", borderRadius: 10, overflow: "hidden" }}>
              <FunnelImage src={ph.src} alt={ph.alt} fill sizes="(max-width: 768px) 50vw, 25vw" style={{ objectFit: "cover" }} />
            </div>
          ))}
        </div>
      ) : (
        isVisible(study.photosTodo) && (
          <p style={{ ...body, marginTop: 12 }}>
            <FactText value={study.photosTodo} />
          </p>
        )
      )}
      {study.quote && (
        <blockquote className="efs-case-quote">
          <p>“{study.quote.text}”</p>
          <cite>— {study.quote.author}, {partner.name}</cite>
        </blockquote>
      )}
      <p style={{ ...body, fontSize: 14, marginTop: 14 }}>
        <a href={partner.href} target="_blank" rel="noopener" className="efs-link" style={{ fontWeight: 600, color: "var(--accent-text)" }}>
          {partner.name} ↗
        </a>
      </p>
      {featured && (
        <div style={{ marginTop: 22 }}>
          <FunnelButton href={FUNNEL_ENTRY.builderPlans} funnel="trade">
            Send your plans
          </FunnelButton>
        </div>
      )}
    </article>
  );
}

/** Homepage teaser for the featured case study, linking to /builders (brief §8). */
export function CaseStudyTeaser({ study }: { study: CaseStudy }) {
  return (
    <section className="efs-section" style={{ background: "var(--surface)", paddingTop: 0 }}>
      <div className="efs-container" style={{ maxWidth: 820 }}>
        <Link href="/builders" className="efs-case-teaser">
          <span className="efs-eyebrow">For builders &amp; developers</span>
          <h3 className="efs-h2" style={{ fontSize: 28, marginBottom: 10 }}>
            {study.headline}
          </h3>
          <p style={body}>{study.summary}</p>
          <span style={{ display: "inline-block", marginTop: 14, fontFamily: "var(--font-dm-sans)", fontSize: 15, fontWeight: 600, color: "var(--accent-text)" }}>
            See how we work with builders →
          </span>
        </Link>
      </div>
    </section>
  );
}
