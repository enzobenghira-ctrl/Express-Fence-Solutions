import type { Metadata } from "next";
import { pageMeta } from "@/lib/page-meta";
import FunnelShell from "@/components/funnel/FunnelShell";
import HomeNextStep from "@/components/funnel/HomeNextStep";
import LastLeadDeliveryNotice from "@/components/funnel/DeliveryFallbackNotice";
import ScreenHeading from "@/components/forms/ScreenHeading";
import { CallButton, PhoneNumber } from "@/components/get-a-quote/ContactButtons";
import { TodoNote } from "@/components/funnel/FactText";
import { SHOW_TODOS } from "@/lib/facts";
import { HOME_SCREENS, isHomeScreen } from "@/lib/forms/final-screens";
import { OWNER_VIDEO_URL } from "@/lib/home-content";
import { SITE } from "@/lib/site-config";

export const metadata: Metadata = pageMeta({
  title: "Your Next Step | Express Fence Solutions",
  description: "Thanks for telling us about your project. Here's your next step with Express Fence Solutions.",
  path: "/thank-you-home",
  robots: { index: false, follow: false },
});

interface Props {
  searchParams: { screen?: string };
}

const body = { fontFamily: "var(--font-dm-sans)", fontSize: 16, lineHeight: 1.65, color: "var(--text-secondary)", textAlign: "center" } as const;

function OwnerVideo() {
  if (!OWNER_VIDEO_URL && !SHOW_TODOS) return null;
  return (
    <div
      style={{
        aspectRatio: "16 / 9",
        borderRadius: 12,
        overflow: "hidden",
        marginBottom: 32,
        background: "var(--surface)",
        border: "1px solid var(--border)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {OWNER_VIDEO_URL ? (
        <video src={OWNER_VIDEO_URL} controls playsInline preload="metadata" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      ) : (
        <TodoNote>30-second owner video — what happens next</TodoNote>
      )}
    </div>
  );
}

// Homeowner Quiz final screens (?screen=, brief §4) — the page also keeps working for the
// original forms, which arrive without a screen.
export default function ThankYouHomePage({ searchParams }: Props) {
  const screen = isHomeScreen(searchParams.screen) ? searchParams.screen : null;

  return (
    <FunnelShell>
      <main className="efs-section" style={{ background: "var(--background)" }}>
        <div style={{ maxWidth: 760, margin: "0 auto" }}>
          {screen ? (
            <>
              <ScreenHeading copy={HOME_SCREENS[screen]} />
              {screen === "book" ? (
                <>
                  <OwnerVideo />
                  <HomeNextStep calendarUrl={process.env.CALENDAR_HOME_URL} />
                  <div style={{ maxWidth: 420, margin: "24px auto 0" }}>
                    <CallButton placement="confirmation" className="efs-btn efs-btn--secondary efs-btn--block">
                      Or call <PhoneNumber />
                    </CallButton>
                  </div>
                </>
              ) : (
                <p style={body}>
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
              <div style={{ textAlign: "center", marginBottom: 32 }}>
                <span className="efs-eyebrow">Request received</span>
                <h1 className="efs-h2" style={{ fontSize: "clamp(38px, 5vw, 56px)", marginBottom: 14 }}>
                  Thanks — your request is in
                </h1>
                <p style={{ fontFamily: "var(--font-dm-sans)", fontSize: 17, lineHeight: 1.65, color: "var(--text-secondary)" }}>Here&apos;s what happens next.</p>
                <LastLeadDeliveryNotice style={{ marginTop: 12 }} />
              </div>
              <OwnerVideo />
              <HomeNextStep calendarUrl={process.env.CALENDAR_HOME_URL} />
            </>
          )}
        </div>
      </main>
    </FunnelShell>
  );
}
