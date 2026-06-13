// Plain-language "how to read this" disclosures for contested or easily
// misread metrics. Keyed by pillar key so adding one is copy-only.
//
// Client-safe (intentionally NOT "server-only"): rendered by the drilldown
// component. This is the trust layer — Metron shows the formula, the source,
// and the honest caveat rather than presenting a number as gospel.

export interface MetricDisclosure {
  title: string;
  formula: string;
  caveat: string;
}

const DISCLOSURES: Record<string, MetricDisclosure> = {
  load: {
    title: "How to read ACWR",
    formula:
      "ACWR = average daily load (last 7 days) ÷ average daily load (last 28 days). Daily load = sets × reps × weight.",
    caveat:
      "Treat ACWR as a ramp-rate sanity check, not an injury predictor. Recent research questions its predictive validity, so read it as one signal among several — alongside check-ins, soreness, and your own read of the athlete."
  }
};

export function disclosureFor(pillarKey: string): MetricDisclosure | null {
  return DISCLOSURES[pillarKey] ?? null;
}
