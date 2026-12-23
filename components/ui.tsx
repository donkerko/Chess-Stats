import Link from "next/link";
import type { ReactNode } from "react";
import { percent } from "@/lib/format";
import { i18n } from "@/lib/locale";
import { PERIODS, type Period } from "@/lib/periods";
import { MODES, type Mode, findPlayer } from "@/lib/players";
import type { Record_ } from "@/lib/stats";

export const COLORS = ["var(--s1)", "var(--s2)", "var(--s3)", "var(--s4)"];

export function Header({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <div className="header">
      <div><h1>{title}</h1><p>{text}</p></div>
      {children}
    </div>
  );
}

export function Card({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="panel">
      <div className="panelhead"><h2>{title}</h2>{note && <span className="small">{note}</span>}</div>
      {children}
    </section>
  );
}

export function Metric({ name, value, note }: { name: string; value: ReactNode; note?: ReactNode }) {
  return (
    <div className="panel">
      <div className="metriclabel">{name}</div>
      <div className="value">{value}</div>
      <div className="small">{note}</div>
    </div>
  );
}

export function Avatar({ name }: { name: string }) {
  return <span className="avatar" style={{ "--av": findPlayer(name)?.color } as React.CSSProperties}>{name[0].toUpperCase()}</span>;
}

export function Person({ name, me }: { name: string; me?: string }) {
  return (
    <div className="person">
      <Avatar name={name} />
      <span className={name === me ? "me" : undefined}>{name}</span>
    </div>
  );
}

type Query = Record<string, string | undefined>;

/** Links that change one URL parameter and keep the others. */
function Tabs({ path, name, value, options, params, title }: { path: string; name: string; value: string; options: (readonly [string, string])[]; params: Query; title: string }) {
  return (
    <nav className="filters" aria-label={title}>
      {options.map(([key, text]) => (
        <Link key={key} href={{ pathname: path, query: { ...params, [name]: key } }} aria-current={key === value} scroll={false}>{text}</Link>
      ))}
    </nav>
  );
}

export async function ModeTabs({ path, mode, params = {} }: { path: string; mode: Mode; params?: Query }) {
  const { t } = await i18n();
  return <Tabs path={path} name="mode" value={mode} params={params} title={t.gameFormat} options={MODES.map((m) => [m, t.modes[m]] as const)} />;
}

export async function PeriodTabs({ path, period, params = {} }: { path: string; period: Period; params?: Query }) {
  const { t } = await i18n();
  return <Tabs path={path} name="period" value={period} params={params} title={t.timePeriod} options={(Object.keys(PERIODS) as Period[]).map((key) => [key, t.periods[key].tab] as const)} />;
}

export async function Bar({ name, value, max, color = COLORS[0], tip }: { name: string; value: number | null; max: number; color?: string; tip?: string }) {
  const { fmt } = await i18n();
  return (
    <div className="barline" data-tip={tip ?? `${name}: ${fmt(value)}`}>
      <span>{name}</span>
      <div className="track"><div className="fill" style={{ width: `${max ? ((value ?? 0) / max) * 100 : 0}%`, background: color }} /></div>
      <span className="num">{fmt(value)}</span>
    </div>
  );
}

export async function Table({ heads, rows, empty }: { heads: string[]; rows: ReactNode[][]; empty?: string }) {
  const { t } = await i18n();
  if (!rows.length) return <p>{empty ?? t.nothingYet}</p>;
  return (
    <div className="tablewrap">
      <table>
        <thead><tr>{heads.map((h) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export async function Donut({ record }: { record: Record_ }) {
  const { t, fmt, pct } = await i18n();
  const total = record.wins + record.losses + record.draws;
  const win = percent(record.wins, total);
  const loss = percent(record.losses, total);
  const items = [[t.wins, record.wins, "var(--green)"], [t.losses, record.losses, "var(--loss)"], [t.draws, record.draws, "var(--draw)"]] as const;
  return (
    <div className="donutrow">
      <div className="donut" data-tip={t.winsOfGames(fmt(record.wins), fmt(total))} style={{ background: `conic-gradient(var(--green) 0 ${win}%, var(--loss) ${win}% ${win + loss}%, var(--draw) ${win + loss}% 100%)` }}>
        <div className="donutinner"><strong>{pct(win)}</strong><span className="fine">{t.winRate}</span></div>
      </div>
      <div className="resultlegend">
        {items.map(([name, value, color]) => (
          <div key={name}><i className="swatch" style={{ background: color }} />{name} <b>{fmt(value)}</b></div>
        ))}
      </div>
    </div>
  );
}

export async function Stack({ parts }: { parts: [number, string, string][] }) {
  const { fmt, pct } = await i18n();
  const total = parts.reduce((sum, [value]) => sum + value, 0);
  return (
    <div className="stack">
      {parts.map(([value, color, name]) => <span key={name} data-tip={`${name}: ${fmt(value)} (${pct(percent(value, total))})`} style={{ width: `${percent(value, total)}%`, background: color }} />)}
    </div>
  );
}
