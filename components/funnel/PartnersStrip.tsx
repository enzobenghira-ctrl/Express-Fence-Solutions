import Image from "next/image";
import { PARTNERS, PARTNER_LOGO_TODO, type Partner } from "@/content/partners";
import FactText from "@/components/funnel/FactText";
import { isVisible } from "@/lib/facts";

function Mark({ p }: { p: Partner }) {
  return (
    <span className="efs-partner-mark">
      {p.logo && <Image src={p.logo.src} alt="" width={p.logo.width} height={p.logo.height} style={{ width: 34, height: 34 }} />}
      {p.wordmark ? (
        <span>
          {p.wordmark.before}
          <em>{p.wordmark.italic}</em>
          {p.wordmark.after}
        </span>
      ) : (
        <span>{p.name}</span>
      )}
    </span>
  );
}

/**
 * "Trusted by South Florida builders" (brief §8): grayscale logos that turn to color on
 * hover, each linking to the partner's site in a new tab, with one relationship line each.
 * Live in production (permission confirmed). Data in content/partners.ts.
 */
export default function PartnersStrip({ background = "background" }: { background?: "background" | "surface" }) {
  return (
    <section className="efs-section" style={{ background: `var(--${background})`, paddingTop: 56, paddingBottom: 56 }} aria-labelledby="partners-heading">
      <div className="efs-container" style={{ textAlign: "center" }}>
        <h2 id="partners-heading" className="efs-eyebrow" style={{ display: "block", marginBottom: 28 }}>
          Trusted by South Florida builders
        </h2>
        <ul className="efs-partners">
          {PARTNERS.map((p) => (
            <li key={p.slug}>
              <a href={p.href} target="_blank" rel="noopener" className="efs-partner" aria-label={`${p.name} (opens their website)`}>
                <Mark p={p} />
              </a>
              <p>{p.relationship}</p>
            </li>
          ))}
        </ul>
        {isVisible(PARTNER_LOGO_TODO) && (
          <p style={{ marginTop: 16 }}>
            <FactText value={PARTNER_LOGO_TODO} />
          </p>
        )}
      </div>
    </section>
  );
}
