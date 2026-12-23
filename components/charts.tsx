import { noonOf } from "@/lib/format";
import { i18n } from "@/lib/locale";

const HEAT = [0, 1, 2, 3, 4].map((i) => `var(--heat${i})`);

export async function Heatmap({ days }: { days: { day: string; games: number }[] }) {
  const max = Math.max(1, ...days.map((d) => d.games));
  const { t, fmt, formatDate, monthName } = await i18n();
  const months = [...new Set(days.map((d) => monthName(noonOf(d.day))))];
  return (
    <div className="calendar">
      <div className="months">{months.map((m) => <span key={m}>{m}</span>)}</div>
      <div className="heatmap">
        {days.map((d) => (
          <div key={d.day} className="heatsquare" data-tip={`${formatDate(noonOf(d.day))}\n${t.games(d.games, fmt(d.games))}`} style={{ background: HEAT[d.games && Math.ceil((d.games / max) * 4)] }} />
        ))}
      </div>
      <div className="heatlegend">{t.less} {HEAT.map((c) => <i key={c} style={{ background: c }} />)} {t.more}</div>
    </div>
  );
}

export async function Spark({ values, period }: { values: number[]; period: string }) {
  const { t, fmt } = await i18n();
  if (values.length < 2) return <span className="fine">—</span>;
  const low = Math.min(...values);
  const range = Math.max(...values) - low || 1;
  const points = values.map((v, i) => `${1 + (i * 98) / (values.length - 1)},${25 - ((v - low) / range) * 22}`);
  const [first, last] = [values[0], values[values.length - 1]];
  return (
    <span className="sparkwrap" data-tip={`${period}\n${fmt(first)} → ${fmt(last)}\n${t.low} ${fmt(low)} · ${t.high} ${fmt(Math.max(...values))}`}>
      <svg className="spark" viewBox="0 0 100 28" aria-hidden="true">
        <polyline points={points.join(" ")} stroke={last >= first ? "var(--green)" : "var(--loss)"} strokeWidth="1.8" fill="none" />
      </svg>
    </span>
  );
}
