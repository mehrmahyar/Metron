// PurposeBar — the "What today builds" / "What this program builds" module bar.
// A calm eyebrow over a row of bigger BenefitModule tiles. No prose: the
// modules are the message. Shared by the session (logger) and program (client
// home) surfaces. Pure + tokens-only; renders nothing when there's nothing to
// say (so an unmapped/empty session stays quiet rather than showing a header).

import { BenefitModule } from "@/components/benefit-module";
import type { BenefitCategoryKey } from "@/lib/content/benefit-categories";

export function PurposeBar({
  title,
  categoryIds
}: {
  title: string;
  categoryIds: BenefitCategoryKey[];
}) {
  if (categoryIds.length === 0) return null;
  return (
    <div style={{ padding: "0 16px 14px" }}>
      <div
        style={{
          padding: "12px 13px 13px",
          borderRadius: "var(--r-lg)",
          background: "var(--bg-tint)",
          border: "1px solid var(--border-subtle)"
        }}
      >
        <div
          style={{
            fontSize: 10.5,
            fontWeight: 600,
            color: "var(--accent-ink)",
            letterSpacing: 0,
            marginBottom: 9
          }}
        >
          {title}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {categoryIds.map((id) => (
            <BenefitModule key={id} categoryId={id} />
          ))}
        </div>
      </div>
    </div>
  );
}
