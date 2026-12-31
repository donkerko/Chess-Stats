"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "./i18n-provider";

const HEIGHT = 250;
const LEFT = 46;
const RIGHT = 10;
const TOP = 12;
const BOTTOM = 26;

export interface RatingHistory {
  /** Full date of each point, for tooltips. */
  dates: string[];
  /** Short date of each point, for the axis. */
  ticks: string[];
  series: { name: string; values: (number | null)[]; idleSince: (string | null)[]; color?: string }[];
}

export function RatingChart({ dates, ticks, series }: RatingHistory) {
  const { t, fmt } = useI18n();
  const wrap = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(600);

  useEffect(() => {
    const node = wrap.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(240, entry.contentRect.width)));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const known = series.flatMap((s) => s.values).filter((v): v is number => v != null);
  const min = Math.min(...known);
  const max = Math.max(...known);
  const step = [5, 10, 20, 25, 50, 100, 200, 250, 500].find((s) => (max - min) / s <= 4) ?? 1000;
  const low = Math.floor(min / step) * step;
  const high = Math.max(low + step, Math.ceil(max / step) * step);
  const grid = Array.from({ length: Math.round((high - low) / step) + 1 }, (_, i) => low + i * step);

  const column = (width - LEFT - RIGHT) / (dates.length - 1);
  const x = (i: number) => LEFT + i * column;
  const y = (v: number) => TOP + (1 - (v - low) / (high - low)) * (HEIGHT - TOP - BOTTOM);
  const labels = width < 420 ? 4 : 6;
  const colors = series.map((s, i) => s.color ?? `var(--s${i + 1})`);
  const hasBreak = series.some((s) => s.idleSince.some(Boolean));
  const labelled = Array.from({ length: labels }, (_, i) => Math.round((i * (dates.length - 1)) / (labels - 1)));

  return (
    <div ref={wrap}>
      {!known.length ? <p>{t.noRated}</p> : (
        <>
          <div className="legend">
            {series.map((s, i) => <span key={s.name}><i className="swatch" style={{ background: colors[i] }} />{s.name}</span>)}
            {hasBreak && <span><i className="dashkey" />{t.breakLegend}</span>}
          </div>
          <svg className="plot" width={width} height={HEIGHT} role="img" aria-label={t.chartLabel(series.map((s) => s.name).join(", "))}>
            {grid.map((v) => (
              <g key={v}>
                <line className="gridline" x1={LEFT} x2={width - RIGHT} y1={y(v)} y2={y(v)} />
                <text x={LEFT - 10} y={y(v) + 4} textAnchor="end">{fmt(v)}</text>
              </g>
            ))}
            {labelled.map((i, n) => (
              <text key={i} x={x(i)} y={HEIGHT - 6} textAnchor={n === 0 ? "start" : n === labels - 1 ? "end" : "middle"}>{ticks[i]}</text>
            ))}
            {series.map((s, index) => {
              const points = s.values.flatMap((v, i) => (v == null ? [] : [{ i, v }]));
              if (!points.length) return null;
              const line = points.map((p) => `${x(p.i)},${y(p.v)}`).join(" ");
              const last = points[points.length - 1];
              // A stretch ending on an idle point is a break, so it is drawn dashed.
              const stretch = (idle: boolean) =>
                points.slice(1).flatMap((p, n) => (Boolean(s.idleSince[p.i]) === idle ? [`M${x(points[n].i)},${y(points[n].v)}L${x(p.i)},${y(p.v)}`] : [])).join("");
              return (
                <g key={s.name} style={{ color: colors[index] }}>
                  {series.length === 1 && <polygon points={`${x(points[0].i)},${HEIGHT - BOTTOM} ${line} ${x(last.i)},${HEIGHT - BOTTOM}`} fill="currentColor" opacity="0.1" />}
                  <path d={stretch(false)} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  <path d={stretch(true)} fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 5" opacity="0.55" />
                  <circle cx={x(last.i)} cy={y(last.v)} r="3.5" fill="currentColor" />
                </g>
              );
            })}
            {dates.map((date, i) => (
              <g key={i} className="column" data-tip={[
                date,
                // Highest first, so the box reads as the ranking on that date.
                ...[...series].sort((a, b) => (b.values[i] ?? -Infinity) - (a.values[i] ?? -Infinity)).map((s) => {
                  const rating = s.values[i] == null ? t.noGamesYet : fmt(s.values[i]);
                  return `${s.name}: ${rating}${s.idleSince[i] ? ` · ${t.lastPlayed(s.idleSince[i]!)}` : ""}`;
                }),
              ].join("\n")}>
                <rect x={x(i) - column / 2} y={0} width={column} height={HEIGHT} fill="transparent" />
                <line x1={x(i)} x2={x(i)} y1={TOP} y2={HEIGHT - BOTTOM} />
                {series.map((s, index) => s.values[i] != null && <circle key={s.name} cx={x(i)} cy={y(s.values[i]!)} r="4" style={{ fill: colors[index] }} />)}
              </g>
            ))}
          </svg>
        </>
      )}
    </div>
  );
}
