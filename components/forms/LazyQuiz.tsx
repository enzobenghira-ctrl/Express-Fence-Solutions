"use client";

// The Homeowner Quiz inline, below the fold: its code loads only when the section scrolls
// near the viewport (brief §9 — the quiz must not slow first paint).

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { Answers } from "@/components/forms/StepForm";

const HomeQuiz = dynamic(() => import("@/components/forms/HomeQuiz"), {
  ssr: false,
  loading: () => <div className="efs-visit-form" style={{ minHeight: 320 }} aria-busy="true" />,
});

export default function LazyQuiz({ initial }: { initial?: Answers }) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return setShow(true);
    const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && setShow(true), { rootMargin: "600px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return <div ref={ref}>{show ? <HomeQuiz initial={initial} /> : <div className="efs-visit-form" style={{ minHeight: 320 }} aria-busy="true" />}</div>;
}
