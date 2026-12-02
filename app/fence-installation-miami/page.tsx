import type { Metadata } from "next";
import { pageMeta } from "@/lib/page-meta";
import SiteShell from "@/components/funnel/SiteShell";
import Testimonials from "@/components/sections/Testimonials";
import FenceMiamiHero from "@/components/sections/FenceMiamiHero";
import FenceMiamiWhyWPC from "@/components/sections/FenceMiamiWhyWPC";
import FenceMiamiFinishes from "@/components/sections/FenceMiamiFinishes";
import FenceMiamiOtherServices from "@/components/sections/FenceMiamiOtherServices";
import FenceMiamiServiceArea from "@/components/sections/FenceMiamiServiceArea";
import FenceMiamiContactStrip from "@/components/sections/FenceMiamiContactStrip";
import FenceMiamiBookingSection from "@/components/sections/FenceMiamiBookingSection";
import FenceMiamiProjects from "@/components/sections/FenceMiamiProjects";
import StickyBookCTA from "@/components/ui/StickyBookCTA";

export const metadata: Metadata = pageMeta({
  title: "WPC Fence Installation in Miami | Express Fence Solutions",
  description: "WPC composite fence installation across Miami-Dade and Broward. No painting or sealing required. Family-owned, with a free in-home measurement.",
  path: "/fence-installation-miami",
  image: { url: "/images/fence-waterway-turf.jpg", alt: "Dark grey WPC composite fence in a South Florida waterfront backyard" },
});

export default function FenceInstallationMiamiPage() {
  return (
    <SiteShell mobileBar="none" contractorBanner={false}>
      <main>
        <FenceMiamiHero />
        <FenceMiamiWhyWPC />
        <FenceMiamiFinishes />
        <FenceMiamiOtherServices />
        <FenceMiamiServiceArea />
        <FenceMiamiProjects />
        <Testimonials />
        <FenceMiamiContactStrip />
        <FenceMiamiBookingSection />
      </main>
      <StickyBookCTA />
    </SiteShell>
  );
}
