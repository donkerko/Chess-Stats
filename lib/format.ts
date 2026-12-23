import { TIME_ZONE } from "./players";

export const LOCALES = ["en", "de"] as const;
export type Locale = (typeof LOCALES)[number];

export const percent = (part: number, whole: number) => (whole ? Math.round((part / whole) * 1000) / 10 : 0);

const dayKey = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" });
/** YYYY-MM-DD of a Unix timestamp in the configured time zone. */
export const dayOf = (seconds: number) => dayKey.format(seconds * 1000);
/** Noon of a YYYY-MM-DD day as a Unix timestamp. */
export const noonOf = (day: string) => Date.parse(`${day}T12:00:00Z`) / 1000;

function build(locale: Locale) {
  const number = new Intl.NumberFormat(locale === "de" ? "de-DE" : "en-US", { maximumFractionDigits: 1 });
  const date = (options: Intl.DateTimeFormatOptions) => {
    const format = new Intl.DateTimeFormat(locale === "de" ? "de-DE" : "en-GB", { timeZone: TIME_ZONE, ...options });
    return (seconds: number) => format.format(seconds * 1000);
  };
  const monthYear = date({ month: "short", year: "2-digit" });
  return {
    fmt: (n: number | null | undefined) => (n == null ? "—" : number.format(n)),
    signed: (n: number) => (n > 0 ? "+" : "") + number.format(n),
    pct: (value: number) => `${number.format(value)}${locale === "de" ? " %" : "%"}`,
    formatDate: date({ day: "numeric", month: "short", year: "numeric" }),
    formatDateTime: date({ day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
    formatDay: date({ day: "numeric", month: "short" }),
    formatMonth: (seconds: number) => monthYear(seconds).replace(" ", " \u2019"),
    monthName: date({ month: "short" }),
  };
}

export type Formatters = ReturnType<typeof build>;

const cache: Partial<Record<Locale, Formatters>> = {};
export const formatters = (locale: Locale): Formatters => (cache[locale] ??= build(locale));
