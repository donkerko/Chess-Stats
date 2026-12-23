"use client";

import { createContext, useContext } from "react";
import type { Locale } from "@/lib/format";
import { translate } from "@/lib/i18n";

const LocaleContext = createContext<Locale>("en");

export function I18nProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export const useI18n = () => translate(useContext(LocaleContext));
