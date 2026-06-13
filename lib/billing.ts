// Shared billing helpers — money formatting, interval labels, and the
// monthly-normalised revenue (MRR) math used by the Business hub.

export type BillingInterval =
  | "week"
  | "month"
  | "quarter"
  | "year"
  | "one_time"
  | "session_pack";

export type SubStatus =
  | "active"
  | "trialing"
  | "past_due"
  | "paused"
  | "canceled"
  | "expired";

export const INTERVAL_LABEL: Record<BillingInterval, string> = {
  week: "Weekly",
  month: "Monthly",
  quarter: "Quarterly",
  year: "Yearly",
  one_time: "One-time",
  session_pack: "Session pack"
};

export const INTERVAL_SHORT: Record<BillingInterval, string> = {
  week: "/wk",
  month: "/mo",
  quarter: "/qtr",
  year: "/yr",
  one_time: "",
  session_pack: ""
};

const CURRENCY_SYMBOL: Record<string, string> = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  CAD: "$",
  AUD: "$"
};

/** Format integer cents as a currency string, dropping the `.00` on round amounts. */
export function formatMoney(cents: number, currency = "USD"): string {
  const sym = CURRENCY_SYMBOL[currency] ?? "$";
  const amount = cents / 100;
  const hasFraction = Math.round(amount * 100) % 100 !== 0;
  return `${sym}${amount.toLocaleString("en-US", {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2
  })}`;
}

/** Normalise a recurring price to a monthly figure (cents). Non-recurring → 0. */
export function monthlyCents(priceCents: number, interval: string): number {
  switch (interval) {
    case "week":
      return Math.round((priceCents * 52) / 12);
    case "month":
      return priceCents;
    case "quarter":
      return Math.round(priceCents / 3);
    case "year":
      return Math.round(priceCents / 12);
    default:
      return 0; // one_time, session_pack don't contribute to MRR
  }
}

/** A subscription counts toward MRR / active revenue when it's live. */
export function isLiveStatus(status: string): boolean {
  return status === "active" || status === "trialing" || status === "past_due";
}

export const STATUS_META: Record<
  SubStatus,
  { label: string; tone: "good" | "warn" | "risk" | "info" | "muted" }
> = {
  active: { label: "Active", tone: "good" },
  trialing: { label: "Trial", tone: "info" },
  past_due: { label: "Past due", tone: "risk" },
  paused: { label: "Paused", tone: "muted" },
  canceled: { label: "Canceled", tone: "muted" },
  expired: { label: "Expired", tone: "muted" }
};

const DAY = 86_400_000;

/** Whole days until a date (negative = overdue). */
export function daysUntil(date: Date | string, from: Date = new Date()): number {
  const target = typeof date === "string" ? new Date(date) : date;
  return Math.ceil((target.getTime() - from.getTime()) / DAY);
}

/** Human label for a renewal date relative to now. */
export function renewLabel(date: Date | string, from: Date = new Date()): string {
  const d = daysUntil(date, from);
  if (d < 0) return `${Math.abs(d)}d overdue`;
  if (d === 0) return "Renews today";
  if (d === 1) return "Renews tomorrow";
  if (d <= 31) return `Renews in ${d}d`;
  const months = Math.round(d / 30);
  return `Renews in ${months} mo`;
}

/** Advance a date by one billing interval. */
export function nextPeriodEnd(from: Date, interval: string): Date {
  const d = new Date(from);
  switch (interval) {
    case "week":
      d.setDate(d.getDate() + 7);
      break;
    case "quarter":
      d.setMonth(d.getMonth() + 3);
      break;
    case "year":
      d.setFullYear(d.getFullYear() + 1);
      break;
    case "month":
    case "session_pack":
    case "one_time":
    default:
      d.setMonth(d.getMonth() + 1);
      break;
  }
  return d;
}
