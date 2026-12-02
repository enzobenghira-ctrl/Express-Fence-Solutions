import Script from "next/script";
import { TRACKING_ENABLED } from "@/lib/tracking-env";

// Production deployment only (lib/tracking-env.ts).
const GA4_ID = TRACKING_ENABLED ? process.env.NEXT_PUBLIC_GA4_ID : undefined;
const ADS_ID = TRACKING_ENABLED ? process.env.NEXT_PUBLIC_GOOGLE_ADS_ID : undefined;

/** gtag.js for GA4 and Google Ads. Renders nothing until at least one ID is configured. */
export default function GoogleTag() {
  const ids = [GA4_ID, ADS_ID].filter(Boolean) as string[];
  if (ids.length === 0) return null;

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${ids[0]}`} strategy="afterInteractive" />
      <Script id="google-tag" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('js', new Date());
          ${ids.map((id) => `gtag('config', '${id}');`).join("\n          ")}
        `}
      </Script>
    </>
  );
}
