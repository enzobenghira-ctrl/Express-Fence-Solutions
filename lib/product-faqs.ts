// Product-page FAQs (brief §7: 3–5 per product). Answers use only facts already on the site
// or in the brief; anything EFS hasn't confirmed is a todo(...), shown on previews and left
// out in production (the FAQ component drops unanswered questions).

import type { FAQItem } from "@/components/funnel/FAQ";
import { todo } from "@/lib/facts";
import type { ProductData } from "@/lib/products-data";
import { SITE } from "@/lib/site-config";
import { PRODUCT_WARRANTY, WARRANTY_CLAIM } from "@/lib/warranty-content";

/** Singular wording for the price question, e.g. "How much does a WPC fence cost?" */
const COST_SUBJECT: Record<string, string> = {
  "wpc-fencing": "a WPC fence",
  "wpc-pergolas": "a WPC pergola",
  "wpc-cladding": "WPC cladding",
  "wpc-decking": "WPC decking",
  gates: "a WPC gate",
  benches: "a WPC bench",
  "aluminum-fences": "an aluminum fence",
  "aluminum-gates": "an aluminum gate",
  "aluminum-pergolas": "an aluminum pergola",
  "container-pools": "a container pool",
};

export function productFaqs(p: ProductData): FAQItem[] {
  const price: FAQItem = {
    question: COST_SUBJECT[p.slug] ? `How much does ${COST_SUBJECT[p.slug]} cost?` : `How much does ${p.name} cost?`,
    answer:
      "We don't publish prices: every project is different. Homeowners get a quote after a free in-home measurement; builders and contractors get a package quote from their plans or a trade price sheet after approval.",
  };
  const supplyInstall: FAQItem = {
    question: "Do you install, or supply only?",
    answer: `Both. We install across ${SITE.serviceArea}, and we supply the product to contractors and builders who install it themselves.`,
  };
  // Only products with a confirmed manufacturer warranty answer this; the rest stay a TODO
  // (hidden in production) until EFS confirms one.
  const w = PRODUCT_WARRANTY[p.slug];
  const warranty: FAQItem = w
    ? { question: "Is there a warranty?", answer: `Yes. ${w.name}: ${w.terms} It doesn't cover installation workmanship or aluminum components. ${WARRANTY_CLAIM}`, link: { label: "Warranty details", href: "/warranty" } }
    : { question: "Is there a warranty?", answer: todo(`${p.name} warranty length and terms`) };

  if (p.line === "wpc") {
    return [
      price,
      supplyInstall,
      {
        question: "How do I maintain it?",
        answer: "No painting or sealing required. Low maintenance: an occasional rinse with a hose keeps it clean.",
      },
      { question: "What colors and finishes are available?", answer: todo(`${p.name} named colors and finishes`) },
      warranty,
    ];
  }
  if (p.line === "aluminum") {
    return [
      price,
      supplyInstall,
      { question: "How do I maintain it?", answer: "No sanding or staining — an occasional rinse keeps it clean." },
      { question: "What colors are available?", answer: todo(`${p.name} powder-coat colors`) },
      warranty,
    ];
  }
  // Container pools
  return [
    price,
    { question: "What sizes are available?", answer: todo("container pool sizes") },
    { question: "What's included?", answer: todo("what a container pool package includes") },
    { question: "How long does it take?", answer: todo("container pool timeline, from order to swimming") },
    warranty,
  ];
}
