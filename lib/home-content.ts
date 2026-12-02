// Copy and facts for the homeowner funnel. Unconfirmed facts are todo(...) placeholders.
// Homeowner landing pages never mention the trade program.

import type { FAQItem } from "@/components/funnel/FAQ";
import { todo, type Fact } from "@/lib/facts";
import { SITE } from "@/lib/site-config";
import { WARRANTY_FAQ_ANSWER } from "@/lib/warranty-content";

// Brief §7 Homeowners: duration and detail per step — [TODO: EFS to confirm].
export const HOME_STEPS: { title: string; text: string; detail?: Fact }[] = [
  {
    title: "Consult",
    text: "We bring real WPC samples, measure your property and talk through what you want.",
    detail: todo("confirm: measurement visit, about 1 hour"),
  },
  {
    title: "Design",
    text: "We lay out the project and send you an itemized proposal.",
    detail: todo("proposal turnaround, e.g. within N days"),
  },
  {
    title: "Install",
    text: "We build it — with no painting or sealing required afterward.",
    detail: todo("install lead time and deposit structure"),
  },
];

/** Brief §7: "We handle permits and HOA approval paperwork." [TODO: confirm] */
export const PERMITS_LINE: Fact = todo("confirm: We handle permits and HOA approval paperwork.");

// Defensible claims only (brief §3): "No painting or sealing required", "Resists rot,
// warping and splintering", "Low maintenance: an occasional rinse".
export const WHY_WPC_FLORIDA = [
  { title: "Sun & heat", text: "No peeling paint or graying stain to redo every few years." },
  { title: "Humidity & rain", text: "Resists rot, warping and splintering in Florida's humidity." },
  { title: "Salt air", text: "A good fit for coastal homes, where salt air wears down wood and painted finishes." },
  { title: "No painting or sealing", text: "No painting or sealing required. Low maintenance: an occasional rinse." },
];

export const HOME_FAQS: FAQItem[] = [
  {
    question: "How much will my project cost?",
    answer: "Every project is quoted after a free consultation, based on its size, the products you choose and your site.",
  },
  {
    question: "Do you serve my area?",
    answer: `We install across ${SITE.serviceArea}.`,
  },
  {
    question: "What happens at the consultation?",
    answer: "We bring real WPC samples, measure your property and talk through design options, then send you a detailed proposal.",
  },
  { question: "How long does installation take?", answer: todo("typical installation times") },
  { question: "Is there a warranty?", answer: WARRANTY_FAQ_ANSWER, link: { label: "Warranty details", href: "/warranty" } },
  { question: "Do you handle permits?", answer: todo("permits: who pulls them, and what it costs the homeowner") },
  { question: "Can you help with HOA approval?", answer: todo("HOA approval: what EFS provides (drawings, specs, paperwork)") },
  { question: "Do you offer financing?", answer: todo("financing — only if offered; otherwise remove this question") },
  {
    question: "Is WPC really low maintenance?",
    answer: "Yes. No painting or sealing required. Low maintenance: an occasional rinse with a hose keeps it clean.",
  },
];

export const HOME_PROJECTS = [
  { type: "fence", name: "Fences", text: "Privacy and decorative fencing." },
  { type: "gate", name: "Gates", text: "Pedestrian and driveway gates to match your fence." },
  { type: "decking", name: "Decking", text: "Decks, pool surrounds and walkways." },
  { type: "pergola", name: "Pergolas", text: "Shade for year-round outdoor living." },
  { type: "cladding", name: "Wall cladding", text: "A wood look for exterior and interior walls." },
  { type: "outdoor-living-package", name: "Outdoor living packages", text: "Deck, pergola, cladding and fencing designed together." },
  { type: "container-pool", name: "Container pools", text: "A complete pool, finished to match your outdoor space." },
];

/** /thank-you-home owner video. Set to a URL (e.g. "/videos/owner-welcome.mp4") when recorded. */
export const OWNER_VIDEO_URL: string | null = null;

