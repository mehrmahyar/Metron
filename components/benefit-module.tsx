// BenefitModule — a prominent, dumb presentational tile: an icon coin + a 1–2
// word benefit label on a tinted card. Bigger and more visible than the old
// pill; in the "what builds" bars these tiles ARE the message (no prose beside
// them). Pure + tokens-only, so it renders safely server- or client-side.

import { BENEFIT_CATEGORIES, type BenefitCategoryKey } from "@/lib/content/benefit-categories";

export function BenefitModule({ categoryId }: { categoryId: BenefitCategoryKey }) {
  const c = BENEFIT_CATEGORIES[categoryId];
  const Icon = c.icon;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        flex: "1 1 calc(50% - 4px)",
        minWidth: 0,
        padding: "11px 12px",
        borderRadius: "var(--r-md)",
        background: c.tintBg,
        color: c.tintInk,
        border: `1px solid ${c.tintBorder ?? "transparent"}`
      }}
    >
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          width: 30,
          height: 30,
          borderRadius: "var(--r-sm)",
          background: "var(--bg-surface)",
          flexShrink: 0
        }}
      >
        <Icon size={17} aria-hidden />
      </span>
      <span style={{ fontSize: 13.5, fontWeight: 600, lineHeight: 1.2, minWidth: 0 }}>
        {c.label}
      </span>
    </div>
  );
}
