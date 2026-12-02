import type { Metadata } from "next";
import { pageMeta } from "@/lib/page-meta";
import FunnelShell from "@/components/funnel/FunnelShell";
import CalendarEmbed from "@/components/funnel/CalendarEmbed";
import TradeCallBooking from "@/components/funnel/TradeCallBooking";
import LastLeadDeliveryNotice from "@/components/funnel/DeliveryFallbackNotice";
import DownloadList, { HAS_DOWNLOADS } from "@/components/funnel/DownloadList";
import ScreenHeading from "@/components/forms/ScreenHeading";
import { SHOW_TODOS } from "@/lib/facts";
import { PRO_SCREENS, isProScreen } from "@/lib/forms/final-screens";
import { SITE } from "@/lib/site-config";

export const metadata: Metadata = pageMeta({
  title: "Request Received, Builders & Trade | Express Fence Solutions",
  description: "Thanks for reaching out. Here's what happens next with your project or trade account.",
  path: "/thank-you-trade",
  robots: { index: false, follow: false },
});

interface Props {
  searchParams: { screen?: string };
}

const body = { fontFamily: "var(--font-dm-sans)", fontSize: 16, lineHeight: 1.65, color: "var(--text-secondary)", textAlign: "center" } as const;

function Downloads({ heading, text }: { heading: string; text: string }) {
  if (!HAS_DOWNLOADS && !SHOW_TODOS) return null;
  return (
    <section aria-labelledby="spec-kit-heading" style={{ marginTop: 40 }}>
      <h2 id="spec-kit-heading" style={{ fontFamily: "var(--font-dm-sans)", fontSize: 18, fontWeight: 700, color: "var(--dark)", marginBottom: 6 }}>
        {heading}
      </h2>
      <p style={{ fontFamily: "var(--font-dm-sans)", fontSize: 14, color: "var(--text-secondary)", marginBottom: 16 }}>{text}</p>
      <DownloadList />
    </section>
  );
}

// Pro form final screens (?screen=, brief §5) — the page also keeps working for the
// original trade forms, which arrive without a screen.
export default function ThankYouTradePage({ searchParams }: Props) {
  const screen = isProScreen(searchParams.screen) ? searchParams.screen : null;

  return (
    <FunnelShell>
      <main className="efs-section" style={{ background: "var(--background)" }}>
        <div style={{ maxWidth: 720, margin: "0 auto" }}>
          {screen ? (
            <>
              <ScreenHeading copy={PRO_SCREENS[screen]} />
              {screen === "pro_call" && (
                <CalendarEmbed url={process.env.CALENDAR_TRADE_URL} title="Book a sample drop or job-site visit" scheduledEvent="Schedule_Trade" fallback={<TradeCallBooking />} />
              )}
              {screen === "pro_spec_download" && <Downloads heading="Spec sheets" text="Download our spec sheets." />}
              {screen !== "pro_call" && (
                <p style={{ ...body, marginTop: 24 }}>
                  Questions in the meantime? Call{" "}
                  <a href={SITE.phone.href} className="efs-link" style={{ fontWeight: 600, color: "var(--dark)" }}>
                    {SITE.phone.display}
                  </a>
                  .
                </p>
              )}
            </>
          ) : (
            <>
              <div style={{ textAlign: "center", marginBottom: 36 }}>
                <span className="efs-eyebrow">Application received</span>
                <h1 className="efs-h2" style={{ fontSize: "clamp(38px, 5vw, 56px)", marginBottom: 16 }}>
                  Book your qualification call
                </h1>
                <p style={{ fontFamily: "var(--font-dm-sans)", fontSize: 17, lineHeight: 1.65, color: "var(--text-secondary)" }}>
                  Pick a time that works for you — we&apos;ll learn about your business and walk you through trade pricing.
                  <br />
                  <strong style={{ color: "var(--dark)" }}>Want samples? We&apos;ll bring them to the call.</strong>
                </p>
                <LastLeadDeliveryNotice style={{ marginTop: 12 }} />
              </div>
              <CalendarEmbed url={process.env.CALENDAR_TRADE_URL} title="Book your qualification call" scheduledEvent="Schedule_Trade" fallback={<TradeCallBooking />} />
              <Downloads heading="Your spec kit" text="Spec sheets and install guides to review before the call." />
            </>
          )}
        </div>
      </main>
    </FunnelShell>
  );
}
