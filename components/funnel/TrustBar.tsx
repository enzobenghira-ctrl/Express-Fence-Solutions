import FactText from "@/components/funnel/FactText";
import { visibleFacts, type Fact } from "@/lib/facts";

/** Thin strip of proof points under a hero. Unconfirmed items show as {{TODO}} on previews and are dropped in production. */
export default function TrustBar({ items }: { items: Fact[] }) {
  const shown = visibleFacts(items);
  if (shown.length === 0) return null;

  return (
    <div style={{ background: "var(--surface)", borderBottom: "1px solid var(--border)" }}>
      <ul
        className="efs-container"
        style={{
          listStyle: "none",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "10px 32px",
          padding: "18px clamp(16px, 4vw, 32px)",
          fontFamily: "var(--font-dm-sans)",
          fontSize: 14,
          lineHeight: "21px",
          fontWeight: 600,
          color: "var(--dark)",
        }}
      >
        {shown.map((item, i) => (
          // Dot aligned to the first line, so an item that wraps on a phone still reads as one bullet.
          <li key={i} style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
            <span aria-hidden style={{ flexShrink: 0, width: 6, height: 6, marginTop: 7.5, borderRadius: "50%", background: "var(--accent)" }} />
            <FactText value={item} />
          </li>
        ))}
      </ul>
    </div>
  );
}
