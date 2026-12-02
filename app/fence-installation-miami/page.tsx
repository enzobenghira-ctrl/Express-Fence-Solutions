import type { Metadata } from "next";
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

export const metadata: Metadata = {
  title: "WPC Fence Installation in Miami | Express Fence Solutions",
  // Under 155 characters, no Okeechobee or absolute claims (brief §7).
  description:
    "WPC composite fence installation across Miami-Dade and Broward. No painting or sealing required. Family-owned, with a free in-home measurement.",
  openGraph: {
    title: "WPC Fence Installation in Miami | Express Fence Solutions",
    description:
      "WPC composite fence installation across Miami-Dade and Broward. No painting or sealing required. Family-owned, with a free in-home measurement.",
    url: "https://expressfencesolutions.com/fence-installation-miami",
    siteName: "Express Fence Solutions",
    images: [
      {
        url: "/images/fence-waterway-turf.jpg",
        width: 1200,
        height: 900,
        alt: "dark grey WPC composite fence installation in a Miami waterfront backyard",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  alternates: { canonical: "https://expressfencesolutions.com/fence-installation-miami" },
  robots: { index: true, follow: true },
};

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
