"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

const NAV = [
  ["Workspace", [["/", "▦", "Overview"], ["/leaderboard", "♛", "Leaderboard"], ["/players", "♙", "Players"], ["/head-to-head", "⚔", "Head-to-head"], ["/matches", "◷", "Match history"]]],
  ["Club", [["/tournaments", "♜", "Tournaments"], ["/activity", "▤", "Activity"]]],
] as const;

export function Nav() {
  const path = usePathname();
  return NAV.map(([heading, items]) => (
    <nav className="navgroup" key={heading}>
      <div className="navheading">{heading}</div>
      {items.map(([href, icon, text]) => (
        <Link key={href} className="navitem" href={href} aria-current={(href === "/" ? path === "/" : path.startsWith(href)) ? "page" : undefined}>
          <span className="navicon">{icon}</span>{text}
        </Link>
      ))}
    </nav>
  ));
}

export function ViewAs({ names, value }: { names: string[]; value: string }) {
  const router = useRouter();
  return (
    <label className="viewas">
      View as
      <select
        value={value}
        onChange={(event) => {
          document.cookie = `viewer=${event.target.value}; path=/; max-age=31536000; samesite=lax`;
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
