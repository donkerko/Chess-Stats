export const PERIODS = {
  "30d": { tab: "30D", name: "30 days", days: 30 },
  "90d": { tab: "90D", name: "90 days", days: 90 },
  "6m": { tab: "6M", name: "6 months", days: 182 },
  "1y": { tab: "1Y", name: "1 year", days: 365 },
  all: { tab: "All", name: "All time", days: null },
} as const;

export type Period = keyof typeof PERIODS;

export const periodFrom = (value: string | undefined, fallback: Period): Period =>
  value && Object.hasOwn(PERIODS, value) ? (value as Period) : fallback;
