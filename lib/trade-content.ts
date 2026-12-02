// Copy and facts for the contractor funnel. Anything not yet confirmed by the owner is
// a todo(...) so it renders as a visible {{TODO}} instead of an invented claim.

import type { FAQItem } from "@/components/funnel/FAQ";
import { todo, type Fact } from "@/lib/facts";

export const TRADE_REASONS = [
  {
    title: "Margin",
    text: "Tiered trade pricing that improves as your monthly volume grows. Exact prices are shared once your account is approved.",
  },
  {
    title: "Reliable supply",
    text: "In-stock items ship now, and partners get a reserved share of every container through our allocation program.",
  },
  {
    title: "Support",
    text: "Samples, spec sheets and install guides for your bids, with samples brought to your office or job site.",
  },
];

/**
 * The homepage's trade section: same reasons, without container allocation — owner decision
 * 2026-12-01 keeps allocation as a program feature on /trade only.
 */
export const HOME_TRADE_REASONS = [
  {
    title: "Margin",
    text: "Tiered trade pricing that improves as your monthly volume grows. Exact prices are shared once your account is approved.",
  },
  { title: "Reliable supply", text: "In-stock items ship now, delivered to your job site." },
  {
    title: "Support",
    text: "Samples, spec sheets and install guides for your bids, with samples brought to your office or job site.",
  },
];

export const TRADE_STEPS = [
  { title: "Open an account", text: "A few quick questions about your business." },
  { title: "Samples", text: "We bring samples to your office or job site." },
  { title: "First project order", text: "Place a first order and put the product to work on a real job." },
  { title: "Monthly allocation", text: "Reserve your share of every container at your tier's pricing." },
];

export interface TradeTier {
  name: string;
  volume: string;
  discount: Fact;
  benefits: Fact[];
  featured?: boolean;
}

// Volume bands mirror the application's monthly-volume question and the lead routing rules.
export const TRADE_TIERS: TradeTier[] = [
  {
    name: "Standard",
    volume: "Under $5k / month",
    discount: todo("Standard discount %"),
    benefits: ["Trade pricing on every order", todo("other Standard benefits")],
  },
  {
    name: "Partner",
    volume: "$5k–$30k / month",
    discount: todo("Partner discount %"),
    benefits: ["A reserved share of every container", "Monthly reorder check-ins", todo("other Partner benefits")],
    featured: true,
  },
  {
    name: "Anchor",
    volume: "$30k+ / month",
    discount: todo("Anchor discount %"),
    benefits: ["Account managed directly by the owner", todo("other Anchor benefits")],
  },
];

export interface TradeProductLine {
  name: string;
  text: string;
  href: string;
  highlights: Fact;
}

export const TRADE_PRODUCT_LINES: TradeProductLine[] = [
  { name: "WPC fencing", text: "Privacy and decorative fencing.", href: "/products/wpc-fencing", highlights: todo("fencing spec highlights") },
  { name: "WPC decking", text: "Decks, pool surrounds and walkways.", href: "/products/wpc-decking", highlights: todo("decking spec highlights") },
  { name: "WPC wall cladding", text: "Exterior and interior wall finishes.", href: "/products/wpc-cladding", highlights: todo("cladding spec highlights") },
  { name: "WPC pergolas", text: "Shade structures for outdoor living.", href: "/products/wpc-pergolas", highlights: todo("pergola spec highlights") },
  { name: "Gates", text: "Pedestrian and driveway gates to match.", href: "/products/gates", highlights: todo("gate spec highlights") },
  { name: "Aluminum fences & gates", text: "Modern fencing with matching gates.", href: "/products/aluminum-fences", highlights: todo("aluminum fence and gate spec highlights") },
  { name: "Aluminum pergolas", text: "Louvered pergolas for adjustable shade.", href: "/products/aluminum-pergolas", highlights: todo("aluminum pergola spec highlights") },
  { name: "Container pools", text: "Complete pools, finished in WPC.", href: "/products/container-pools", highlights: todo("container pool spec highlights") },
];

export const TRADE_FAQS: FAQItem[] = [
  { question: "Is there a minimum order?", answer: todo("minimum order") },
  {
    // Brief §7 Trade: delivery terms replace the old pickup answer.
    question: "Do you deliver?",
    answer: [
      "We deliver to job sites in Miami-Dade and Broward.",
      todo("delivery terms for Miami-Dade and Broward"),
      "Delivery to Palm Beach, Martin, St. Lucie and Okeechobee is quoted per order.",
    ],
  },
  {
    question: "What are your lead times?",
    answer: ["In-stock items ship now.", todo("lead times for larger orders (no container dates — owner decision)")],
  },
  { question: "What are the payment terms?", answer: todo("payment terms") },
  { question: "When do I see trade prices?", answer: "Exact prices are shared once your trade account is approved." },
  {
    question: "Do you offer samples?",
    answer: "Yes. We bring samples to your qualification call, or you can request samples on their own.",
    link: { label: "Request samples", href: "/trade/samples" },
  },
];

export const INSTALLER_FAQS: FAQItem[] = [
  { question: "Who can join the network?", answer: todo("installer requirements (license, insurance, experience)") },
  { question: "How are jobs assigned?", answer: todo("how referrals are assigned") },
  {
    question: "What kind of jobs are referred?",
    answer: "Homeowner projects we don't install ourselves — typically smaller jobs, or jobs outside our installation area.",
  },
  { question: "How is the material priced?", answer: todo("installer material pricing") },
];
