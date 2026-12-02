// Copy for /builders (brief §7, "New page: Builders & Developers"). Everything here is either
// written in the brief or a todo(...) waiting on EFS — no invented facts.

import type { FAQItem } from "@/components/funnel/FAQ";
import { todo } from "@/lib/facts";
import { SITE } from "@/lib/site-config";

export const BUILDER_BENEFITS = [
  { title: "Takeoff and package quote in 48–72 hours", text: "Send your plans and we'll return a takeoff and a package quote for the full outdoor scope." },
  { title: "Design-assist with your architect", text: "We work with your architect on layouts, details and finishes." },
  { title: "Scheduled around your build", text: "Delivery and installation are planned around your construction schedule." },
  { title: "Samples at your office or job site", text: "We bring samples to you, so your team and your clients can see them in place." },
];

export const BUILDER_STEPS = [
  { title: "Send plans", text: "Share your plans or renderings." },
  { title: "Takeoff and quote", text: "We return a takeoff and package quote." },
  { title: "Samples and approval", text: "Samples at your office or job site; you approve the package." },
  { title: "Container slot reserved", text: "We reserve a container slot for your project." },
  { title: "Delivery and install", text: "Delivered and installed on your build schedule." },
];

export const BUILDER_FAQS: FAQItem[] = [
  {
    question: "What are your lead times, and how does container allocation work?",
    answer: [
      "In-stock items ship now. Larger orders ship on the next container, and once your package is approved we reserve a container slot for your project.",
      todo("typical lead times from approval to delivery"),
    ],
  },
  {
    question: "Can you supply only, or supply and install?",
    answer: `Both. We can supply the full package for your own crews, or supply and install it with ours across ${SITE.serviceArea}.`,
  },
  { question: "What warranty do you offer?", answer: todo("warranty length and terms") },
  { question: "Can you provide insurance certificates?", answer: "Yes. Certificates of insurance (COI) are available on request." },
  {
    question: "What's your service area?",
    answer: `We install across ${SITE.serviceArea}. Outside that area, we can supply the product by arrangement.`,
  },
];

/** Marcelo's direct contact on the closing CTA. [TODO: confirm phone to show] */
export const MARCELO_CONTACT = todo("Marcelo's direct contact (confirm the phone number to show)");
