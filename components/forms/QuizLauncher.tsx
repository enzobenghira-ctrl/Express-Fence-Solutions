"use client";

// Brief §4: the Homeowner Quiz "opens as a modal from every Get a Home Quote button".
// Instead of wiring each button, one document-level listener catches clicks on any link to
// /get-a-quote and opens the quiz in a dialog, keeping the link's ?product= / ?type= /
// ?package= preselect. The quiz code loads on that first click (brief §9: it must not slow
// first paint). Without JavaScript, or with ctrl/cmd-click, the link still goes to the page.

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { quizInitial } from "@/components/forms/quiz-params";
import type { Answers } from "@/components/forms/StepForm";

const HomeQuiz = dynamic(() => import("@/components/forms/HomeQuiz"), {
  ssr: false,
  loading: () => <div className="efs-visit-form" style={{ minHeight: 320 }} aria-busy="true" />,
});

const QUIZ_PATH = "/get-a-quote";

export default function QuizLauncher() {
  const pathname = usePathname();
  const [initial, setInitial] = useState<Answers | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || link.target === "_blank" || link.hasAttribute("data-no-quiz-modal")) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname !== QUIZ_PATH) return;
      // On /get-a-quote itself the quiz is already on the page.
      if (window.location.pathname === QUIZ_PATH) return;
      e.preventDefault();
      returnFocus.current = link;
      setInitial(quizInitial({ product: url.searchParams.get("product"), type: url.searchParams.get("type"), package: url.searchParams.get("package") }));
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  // Close when the quiz navigates to its thank-you page (or anywhere else).
  useEffect(() => setInitial(null), [pathname]);

  const open = initial !== null;
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function close() {
    setInitial(null);
    returnFocus.current?.focus();
  }

  if (!open) return null;
  return (
    <div className="efs-quiz-modal" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div role="dialog" aria-modal="true" aria-labelledby="efs-quiz-modal-title" className="efs-quiz-modal-panel">
        <div className="efs-quiz-modal-head">
          <p id="efs-quiz-modal-title">Get a home quote</p>
          <button ref={closeRef} type="button" onClick={close} aria-label="Close">
            <X size={20} aria-hidden />
          </button>
        </div>
        <HomeQuiz initial={initial} />
      </div>
    </div>
  );
}
