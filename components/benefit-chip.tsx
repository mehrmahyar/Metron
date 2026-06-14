// BenefitChip — a small, dumb, presentational pill: icon + 1-2 word label +
// tint, driven entirely by a BenefitCategory. No state, no logic. Two sizes.
//
// Mirrors the receipt's material (tinted, soft, silent — never animates on its
// own). Tokens only. When rendered inside an interactive row it stays a `span`
// so it never introduces a nested tab stop (see exercise-purpose.tsx).
//
// Spec: docs/research/modular-purpose-ui.md §2.1.

import type { BenefitCategory } from "@/lib/content/benefit-categories";

export type BenefitChipProps = {
  category: BenefitCategory;
  size?: "sm" | "md";
};

export function BenefitChip({ category, size = "sm" }: BenefitChipProps) {
  const Icon = category.icon;
  const sm = size === "sm";

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: sm ? 5 : 6,
        padding: sm ? "3px 9px" : "5px 11px",
        borderRadius: "var(--r-pill)",
        background: category.tintBg,
        color: category.tintInk,
        border: `1px solid ${category.tintBorder ?? "transparent"}`,
        fontSize: sm ? 11 : 12,
        fontWeight: 600,
        letterSpacing: 0,
        whiteSpace: "nowrap",
        lineHeight: 1.2,
      }}
    >
      <Icon size={sm ? 12 : 14} style={{ flexShrink: 0 }} aria-hidden />
      {category.label}
    </span>
  );
}
