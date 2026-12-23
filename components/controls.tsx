"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { LOCALES } from "@/lib/format";
import { useI18n } from "./i18n-provider";

const NAV = [
  ["workspace", [["/", "▦", "overview"], ["/leaderboard", "♛", "leaderboard"], ["/players", "♙", "players"], ["/head-to-head", "⚔", "headToHead"], ["/matches", "◷", "matches"]]],
  ["club", [["/tournaments", "♜", "tournaments"], ["/activity", "▤", "activity"]]],
] as const;

export function Nav() {
  const path = usePathname();
  const { t } = useI18n();
  return NAV.map(([heading, items]) => (
    <nav className="navgroup" key={heading}>
      <div className="navheading">{t.nav[heading]}</div>
      {items.map(([href, icon, key]) => (
        <Link key={href} className="navitem" href={href} aria-current={(href === "/" ? path === "/" : path.startsWith(href)) ? "page" : undefined}>
          <span className="navicon">{icon}</span>{t.nav[key]}
        </Link>
      ))}
    </nav>
  ));
}

const remember = (name: string, value: string) => {
  document.cookie = `${name}=${value}; path=/; max-age=31536000; samesite=lax`;
};

export function LanguagePicker() {
  const router = useRouter();
  const { locale, t } = useI18n();
  return (
    <div className="filters language" role="group" aria-label={t.language}>
      {LOCALES.map((code) => (
        <button
          key={code}
          aria-pressed={code === locale}
          onClick={() => {
            remember("lang", code);
            router.refresh();
          }}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

export function ViewAs({ names, value }: { names: string[]; value: string }) {
  const router = useRouter();
  const { t } = useI18n();
  return (
    <label className="viewas">
      {t.viewAs}
      <select
        value={value}
        onChange={(event) => {
          remember("viewer", event.target.value);
          router.refresh();
        }}
      >
        {names.map((name) => <option key={name}>{name}</option>)}
      </select>
    </label>
  );
}

/** A select that stores its value in the URL. */
export function Picker({ param, value, options, title }: { param: string; value: string; options: [string, string][]; title: string }) {
  const router = useRouter();
  const path = usePathname();
  const search = useSearchParams();
  return (
    <select
      aria-label={title}
      value={value}
      onChange={(event) => {
        const next = new URLSearchParams(search);
        next.set(param, event.target.value);
        next.delete("page");
        router.push(`${path}?${next}`, { scroll: false });
      }}
    >
      {options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
    </select>
  );
}
