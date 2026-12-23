import { TIME_ZONE } from "./players";

export const fmt = (n: number | null | undefined) => (n == null ? "—" : n.toLocaleString("en-US"));
export const signed = (n: number) => (n > 0 ? "+" : "") + n;
export const percent = (part: number, whole: number) => (whole ? Math.round((part / whole) * 1000) / 10 : 0);

const dayKey = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" });
const shortDate = new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, day: "numeric", month: "short", year: "numeric" });

const monthYear = new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, month: "short", year: "2-digit" });
const dayMonth = new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, day: "numeric", month: "short" });
export const formatMonth = (seconds: number) => monthYear.format(seconds * 1000).replace(" ", " \u2019");
export const formatDay = (seconds: number) => dayMonth.format(seconds * 1000);

/** YYYY-MM-DD of a Unix timestamp in the configured time zone. */
export const dayOf = (seconds: number) => dayKey.format(seconds * 1000);
export const formatDate = (seconds: number) => shortDate.format(seconds * 1000);
