export const PERIODS = {
  "30d": { days: 30 },
  "90d": { days: 90 },
  "6m": { days: 182 },
  "1y": { days: 365 },
  all: { days: null },
} as const;

export type Period = keyof typeof PERIODS;

export const periodFrom = (value: string | undefined, fallback: Period): Period =>
  value && Object.hasOwn(PERIODS, value) ? (value as Period) : fallback;
