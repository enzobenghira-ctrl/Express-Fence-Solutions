import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import MetaPixel from "@/components/MetaPixel";
import GoogleTag from "@/components/GoogleTag";
import AttributionCapture from "@/components/funnel/AttributionCapture";
import ClickTracker from "@/components/funnel/ClickTracker";
import QuizLauncher from "@/components/forms/QuizLauncher";
import { SITE } from "@/lib/site-config";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://expressfencesolutions.com"),
  title: "Premium WPC Outdoor Systems | Express Fence Solutions",
  description:
    "Premium WPC outdoor systems for South Florida: fences, gates, pergolas, cladding and container pools. Supplied, delivered and installed.",
  openGraph: {
    title: "Express Fence Solutions — Premium WPC, built for Florida",
    description:
      "Premium WPC fencing, decking, cladding, pergolas and gates — supplied to contractors and installed for homeowners across South Florida.",
    url: "https://expressfencesolutions.com",
    siteName: "Express Fence Solutions",
    images: [{ url: "/images/fence-waterway-turf.jpg", alt: "Charcoal WPC privacy fence along a South Florida waterway" }],
    locale: "en_US",
    type: "website",
  },
  // No site-wide canonical: each page sets its own (a layout canonical would point every page at the homepage).
  robots: { index: true, follow: true },
  other: {
    "facebook-domain-verification": "6hwuisx9mjriqbpo8nnx27jazjrtwh",
  },
};

// Service-area business: no street address and no map link (brief §9).
const schema = {
  "@context": "https://schema.org",
  "@type": "HomeAndConstructionBusiness",
  "@id": `${SITE.url}/#business`,
  name: SITE.legalName,
  logo: `${SITE.url}/images/logo.png`,
  image: `${SITE.url}/images/fence-waterway-turf.jpg`,
  telephone: SITE.phone.e164,
  email: SITE.email,
  url: SITE.url,
  areaServed: SITE.serviceCounties.map((county) => ({ "@type": "AdministrativeArea", name: `${county} County, FL` })),
  sameAs: [SITE.instagram],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${dmSans.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      </head>
      <body>
        <MetaPixel />
        <GoogleTag />
        <AttributionCapture />
        <ClickTracker />
        <QuizLauncher />
        {children}
      </body>
    </html>
  );
}
