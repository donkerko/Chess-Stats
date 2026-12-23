import { cookies, headers } from "next/headers";
import type { Locale } from "./format";
import { translate } from "./i18n";

/** The picked language, else German for German browsers, else English. */
async function locale(): Promise<Locale> {
  const picked = (await cookies()).get("lang")?.value;
  if (picked === "en" || picked === "de") return picked;
  return /^de\b/i.test((await headers()).get("accept-language") ?? "") ? "de" : "en";
}

export const i18n = async () => translate(await locale());
