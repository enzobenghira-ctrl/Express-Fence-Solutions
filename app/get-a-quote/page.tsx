import type { Metadata } from "next";
import { pageMeta } from "@/lib/page-meta";
import FunnelShell from "@/components/funnel/FunnelShell";
import TestimonialBlock from "@/components/funnel/TestimonialBlock";
import ProcessSteps from "@/components/funnel/ProcessSteps";
import ProjectGallery from "@/components/funnel/ProjectGallery";
import FAQ from "@/components/funnel/FAQ";
import FactText from "@/components/funnel/FactText";
import BookingHero from "@/components/get-a-quote/BookingHero";
import { ClosingCta, WhyInPerson } from "@/components/get-a-quote/BookingSections";
import StickyBookingBar from "@/components/get-a-quote/StickyBookingBar";
import HomeQuiz from "@/components/forms/HomeQuiz";
import { quizInitial } from "@/components/forms/quiz-params";
import { isVisible } from "@/lib/facts";
import { HOME_PROJECT_TYPES } from "@/lib/forms/home";
import { CALL_HOURS, QUOTE_FAQS, WHY_IN_PERSON } from "@/lib/get-a-quote/content";
import { HOME_STEPS } from "@/lib/home-content";
import { SITE } from "@/lib/site-config";

export const metadata: Metadata = pageMeta({
  title: "Get a Free Home Quote | Express Fence Solutions",
  description: "Answer a few quick questions about your project. We bring WPC samples, measure your property and build an exact quote. Serving South Florida.",
  path: "/get-a-quote",
  image: { url: "/images/fence-black-modern-home.jpg", alt: "Black horizontal WPC fence at a modern South Florida home" },
});

interface Props {
  searchParams: { type?: string; product?: string; package?: string };
}

// The Homeowner Quiz's home (brief §4); every "Get a Home Quote" link elsewhere opens the
// same quiz in a modal. We never price online: call first, then WhatsApp, then the quiz,
// which ends on the right next step for the project (e.g. booking the in-home measurement).
export default function GetAQuotePage({ searchParams }: Props) {
  const presetType = HOME_PROJECT_TYPES.some((t) => t.value === searchParams.type) ? searchParams.type : undefined;

  return (
    <FunnelShell>
      <main>
        <BookingHero projectType={presetType} callHours={isVisible(CALL_HOURS) ? <FactText value={CALL_HOURS} /> : null} />
        <WhyInPerson items={WHY_IN_PERSON} />

        <section id="book" className="efs-section" style={{ background: "var(--surface)" }}>
          <div style={{ maxWidth: 640, margin: "0 auto" }}>
            <div style={{ textAlign: "center", marginBottom: 28 }}>
              <h2 className="efs-h2" style={{ marginBottom: 12 }}>
                Get your home quote
              </h2>
              <p className="efs-booking-lead">A few quick questions about your project. About two minutes.</p>
            </div>
            <HomeQuiz initial={quizInitial({ product: searchParams.product, type: searchParams.type, package: searchParams.package })} />
          </div>
        </section>

        <TestimonialBlock audience="home" eyebrow="Google reviews" title="What homeowners say" />
        <ProcessSteps eyebrow="How it works" title="Consult, design, install" steps={HOME_STEPS} background="background" />
        <ProjectGallery />
        <FAQ eyebrow="Questions" items={QUOTE_FAQS} />
        <ClosingCta projectType={presetType} />
      </main>
      <StickyBookingBar projectType={presetType} />
    </FunnelShell>
  );
}
