import type { Metadata } from "next";
import { pageMeta } from "@/lib/page-meta";
import FunnelShell from "@/components/funnel/FunnelShell";
import Hero from "@/components/funnel/Hero";
import TestimonialBlock from "@/components/funnel/TestimonialBlock";
import ProForm from "@/components/forms/ProForm";
import { SITE } from "@/lib/site-config";

export const metadata: Metadata = pageMeta({
  title: "Builders, Contractors & Architects | Express Fence Solutions",
  description: "Builders, developers, contractors and architects: tell us about your project or business and we'll follow up with the right next step.",
  path: "/pro",
});

interface Props {
  searchParams: { role?: string };
}

// Pro form (brief §5): replaces /trade/apply (301). Same landing layout: logo-only header,
// form beside the hero, one testimonial.
export default function ProPage({ searchParams }: Props) {
  return (
    <FunnelShell>
      <main>
        <Hero
          offsetForHeader={false}
          eyebrow="Builders · Contractors · Architects"
          title="Tell us about your project"
          subtitle="WPC fencing, gates, pergolas, cladding and container pools, supplied or installed. A few quick questions, then we'll follow up with the right next step."
          image={{ src: "/images/gate-charcoal-single.jpg", alt: "Charcoal WPC gate with white aluminum frame on a South Florida home", position: "center 40%" }}
          trustItems={["Trade pricing after approval", "Samples brought to your office or job site", `Serving ${SITE.serviceAreaShort}`]}
          aside={<ProForm roleParam={searchParams.role} />}
        />
        <TestimonialBlock audience="trade" limit={1} />
      </main>
    </FunnelShell>
  );
}
