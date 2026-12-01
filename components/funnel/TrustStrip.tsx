import TrustBar from "@/components/funnel/TrustBar";
import { todo, type Fact } from "@/lib/facts";

// Brief §3 trust strip, reused on the homepage, /builders, /trade, /homeowners and product
// pages. Replace each todo(...) with the confirmed text (e.g. "12 years in business") once
// EFS supplies it. Unconfirmed items show as {{TODO}} on previews and are hidden in
// production, so until then production shows only "Family-owned".
export const TRUST_FACTS: Fact[] = [
  todo("years in business, e.g. '12 years in business'"),
  todo("license #, e.g. 'Licensed & insured · Lic. #…'"),
  todo("projects completed, e.g. '400+ projects completed'"),
  todo("warranty, e.g. '10-year warranty'"),
  "Family-owned",
];

export default function TrustStrip() {
  return <TrustBar items={TRUST_FACTS} />;
}
