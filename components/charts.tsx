import { fmt, formatDate } from "@/lib/format";

const dayName = (day: string) => formatDate(Date.parse(`${day}T12:00:00Z`) / 1000);
export const gamesTip = (games: number) => `${fmt(games)} ${games === 1 ? "game" : "games"}`;

const HEAT = [0, 1, 2, 3, 4].map((i) => `var(--heat${i})`);

export function Heatmap({ days }: { days: { day: string; games: number }[] }) {
  const max = Math.max(1, ...days.map((d) => d.games));
  const months = [...new Set(days.map((d) => dayName(d.day).split(" ")[1]))];
  return (
    <div className="calendar">
      <div className="months">{months.map((m) => <span key={m}>{m}</span>)}</div>
      <div className="heatmap">
        {days.map((d) => (
          <div key={d.day} className="heatsquare" data-tip={`${dayName(d.day)}\n${gamesTip(d.games)}`} style={{ background: HEAT[d.games && Math.ceil((d.games / max) * 4)] }} />
        ))}
      </div>
      <div className="heatlegend">Less {HEAT.map((c) => <i key={c} style={{ background: c }} />)} More</div>
    </div>
  );
}

export function Spark({ values, period }: { values: number[]; period: string }) {
  if (values.length < 2) return <span className="fine">—</span>;
  const low = Math.min(...values);
  const range = Math.max(...values) - low || 1;
  const points = values.map((v, i) => `${1 + (i * 98) / (values.length - 1)},${25 - ((v - low) / range) * 22}`);
  const [first, last] = [values[0], values[values.length - 1]];
  return (
    <span className="sparkwrap" data-tip={`${period}\n${fmt(first)} → ${fmt(last)}\nLow ${fmt(low)} · High ${fmt(Math.max(...values))}`}>
      <svg className="spark" viewBox="0 0 100 28" aria-hidden="true">
        <polyline points={points.join(" ")} stroke={last >= first ? "var(--green)" : "var(--loss)"} strokeWidth="1.8" fill="none" />
      </svg>
    </span>
  );
}
