import Image from "next/image";
import { PARTNERS, PARTNERS_PROOF_VIDEO, type Partner } from "@/content/partners";
import FunnelButton from "@/components/funnel/FunnelButton";
import PartnersProofVideo from "@/components/funnel/PartnersProofVideo";
import { FUNNEL_ENTRY } from "@/lib/site-config";

/** Visual height of every logo in the strip, in CSS px (the logo itself, not its padding). */
const LOGO_INK_HEIGHT = 44;

function Logo({ p }: { p: Partner }) {
  const { src, width, height, inkHeight } = p.logo;
  const h = (LOGO_INK_HEIGHT * height) / inkHeight;
  // unoptimized: serve the small PNG as is (no resampling or re-encoding of the logo).
  return <Image src={src} alt="" width={width} height={height} unoptimized style={{ height: h, width: (h * width) / height }} />;
}

/**
 * "Trusted by South Florida builders" (brief §8): official partner logos, all in the site's
 * dark color and matched in visual height. Muted (grayscale, 75% opacity) until hover or
 * focus. Each links to the partner's site in a new tab, with one relationship line each.
 * Live in production (permission confirmed). Data in content/partners.ts.
 * `proofVideo` adds a looping video of partner work under the logos, with a "Send your
 * plans" button (homepage and /builders only, not /about).
 */
export default function PartnersStrip({
  background = "background",
  proofVideo = false,
}: {
  background?: "background" | "surface";
  proofVideo?: boolean;
}) {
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
                <Logo p={p} />
              </a>
              <p>{p.relationship}</p>
            </li>
          ))}
        </ul>
        {proofVideo && (
          <div className="efs-proof">
            <PartnersProofVideo {...PARTNERS_PROOF_VIDEO} />
            <FunnelButton href={FUNNEL_ENTRY.builderPlans} funnel="trade">
              Send your plans
            </FunnelButton>
          </div>
        )}
      </div>
    </section>
  );
}
