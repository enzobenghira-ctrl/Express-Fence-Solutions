import TrustBar from "@/components/funnel/TrustBar";
import type { Fact } from "@/lib/facts";
import { TRUST_WARRANTY } from "@/lib/warranty-content";

// Brief §3 trust strip, reused on the homepage, /builders, /trade, /homeowners and product
// pages. Owner decision 2026-12-02: no license, insurance or projects-completed items.
export const TRUST_FACTS: Fact[] = ["Family-owned since 2023", TRUST_WARRANTY];

export default function TrustStrip() {
  return <TrustBar items={TRUST_FACTS} />;
}
