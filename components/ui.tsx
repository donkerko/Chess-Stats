import Link from "next/link";
import type { ReactNode } from "react";
import { fmt, percent } from "@/lib/format";
import { MODES, type Mode, findPlayer } from "@/lib/players";
import type { Record_ } from "@/lib/stats";

export const label = (mode: string) => mode[0].toUpperCase() + mode.slice(1);
export const COLORS = ["#57d3a1", "#83a9e8", "#edc477", "#b09de8"];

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

export function ModeTabs({ path, mode, params = {} }: { path: string; mode: Mode; params?: Record<string, string> }) {
  return (
    <nav className="filters" aria-label="Game format">
      {MODES.map((m) => (
        <Link key={m} href={{ pathname: path, query: { ...params, mode: m } }} aria-current={m === mode} scroll={false}>{label(m)}</Link>
      ))}
    </nav>
  );
}

export function Bar({ name, value, max, color = COLORS[0] }: { name: string; value: number | null; max: number; color?: string }) {
  return (
    <div className="barline">
      <span>{name}</span>
      <div className="track"><div className="fill" style={{ width: `${max ? ((value ?? 0) / max) * 100 : 0}%`, background: color }} /></div>
      <span className="num">{fmt(value)}</span>
    </div>
  );
}

export function Table({ heads, rows, empty = "Nothing to show yet." }: { heads: string[]; rows: ReactNode[][]; empty?: string }) {
  if (!rows.length) return <p>{empty}</p>;
  return (
    <div className="tablewrap">
      <table>
        <thead><tr>{heads.map((h) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export function Donut({ record }: { record: Record_ }) {
  const total = record.wins + record.losses + record.draws;
  const win = percent(record.wins, total);
  const loss = percent(record.losses, total);
  const items = [["Wins", record.wins, "#57d3a1"], ["Losses", record.losses, "#e58188"], ["Draws", record.draws, "#768792"]] as const;
  return (
    <div className="donutrow">
      <div className="donut" style={{ background: `conic-gradient(#57d3a1 0 ${win}%, #e58188 ${win}% ${win + loss}%, #768792 ${win + loss}% 100%)` }}>
        <div className="donutinner"><strong>{win}%</strong><span className="fine">Win rate</span></div>
      </div>
      <div className="resultlegend">
        {items.map(([name, value, color]) => (
          <div key={name}><i className="swatch" style={{ background: color }} />{name} <b>{fmt(value)}</b></div>
        ))}
      </div>
    </div>
  );
}

export function Stack({ parts }: { parts: [number, string][] }) {
  const total = parts.reduce((sum, [value]) => sum + value, 0);
  return (
    <div className="stack">
      {parts.map(([value, color]) => <span key={color} style={{ width: `${percent(value, total)}%`, background: color }} />)}
    </div>
  );
}
