"use client";

import { useEffect, useState } from "react";
import { DeliveryFallbackLine } from "@/components/funnel/DeliveryFallbackNotice";
import { readLastLead } from "@/lib/last-lead";
import type { ScreenCopy } from "@/lib/forms/final-screens";

/**
 * Final-screen heading: fills "{first}" from the submission (tab-scoped sessionStorage) and
 * adds the "call us" line when /api/lead saved the lead but couldn't email it.
 */
export default function ScreenHeading({ copy }: { copy: ScreenCopy }) {
  const [first, setFirst] = useState("");
  const [undelivered, setUndelivered] = useState(false);

  useEffect(() => {
    const lead = readLastLead();
    setFirst((lead?.contact.contactName ?? "").trim().split(/\s+/)[0] ?? "");
    setUndelivered(lead?.delivered === false);
  }, []);

  const title = copy.title.includes("{first}") ? (first ? copy.title.replace("{first}", first) : copy.title.replace(", {first}", "")) : copy.title;
  return (
    <div style={{ textAlign: "center", marginBottom: 32 }}>
      <h1 className="efs-h2" style={{ fontSize: "clamp(34px, 5vw, 52px)", marginBottom: 14 }}>
        {title}
      </h1>
      <p style={{ fontFamily: "var(--font-dm-sans)", fontSize: 18, lineHeight: 1.6, color: "var(--text-secondary)", maxWidth: 560, margin: "0 auto" }}>{copy.body}</p>
      {undelivered && <DeliveryFallbackLine style={{ marginTop: 12 }} />}
    </div>
  );
}
