import { fmt, formatDate } from "@/lib/format";
import { COLORS } from "./ui";

export function RatingChart({ labels, series }: { labels: string[]; series: { name: string; values: (number | null)[] }[] }) {
  const known = series.flatMap((s) => s.values).filter((v): v is number => v != null);
  if (!known.length) return <p>No rated games in this format yet.</p>;
  const low = Math.floor((Math.min(...known) - 20) / 100) * 100;
  const step = Math.max(50, Math.ceil((Math.max(...known) - low + 10) / 200) * 50);
  const high = low + step * 4;
  const x = (i: number) => 44 + (i * 336) / (labels.length - 1);
  const y = (v: number) => 176 - ((v - low) / (high - low)) * 154;
  return (
    <>
      <div className="legend">
        {series.map((s, i) => <span key={s.name}><i className="swatch" style={{ background: COLORS[i] }} />{s.name}</span>)}
      </div>
      <svg className="plot" viewBox="0 0 395 205" role="img" aria-label={`Rating history of ${series.map((s) => s.name).join(", ")}`}>
        <path d="M44 22H380M44 60.5H380M44 99H380M44 137.5H380M44 176H380" stroke="#344148" />
        {[0, 1, 2, 3, 4].map((i) => <text key={i} x="37" y={26 + i * 38.5} textAnchor="end">{fmt(high - i * step)}</text>)}
        {labels.map((text, i) => <text key={i} x={x(i)} y="194" textAnchor="middle">{text}</text>)}
        {series.map((s, index) => {
          const points = s.values.flatMap((v, i) => (v == null ? [] : [{ cx: x(i), cy: y(v), v, month: labels[i] }]));
          return (
            <g key={s.name} fill={COLORS[index]}>
              <polyline points={points.map((p) => `${p.cx},${p.cy}`).join(" ")} fill="none" stroke={COLORS[index]} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />
              {points.map((p) => <circle key={p.month} cx={p.cx} cy={p.cy} r="3"><title>{`${s.name}, ${p.month}: ${p.v}`}</title></circle>)}
            </g>
          );
        })}
      </svg>
    </>
  );
}

const HEAT = ["#303a41", "#244a3b", "#2e7053", "#3b9c72", "#70d5a5"];

export function Heatmap({ days }: { days: { day: string; games: number }[] }) {
  const max = Math.max(1, ...days.map((d) => d.games));
  const months = [...new Set(days.map((d) => formatDate(Date.parse(`${d.day}T12:00:00Z`) / 1000).split(" ")[1]))];
  return (
    <>
      <div className="months">{months.map((m) => <span key={m}>{m}</span>)}</div>
      <div className="heatmap">
        {days.map((d) => (
          <div key={d.day} className="heatsquare" title={`${d.day}: ${d.games} games`} style={{ background: HEAT[d.games && Math.ceil((d.games / max) * 4)] }} />
        ))}
      </div>
      <div className="heatlegend">Less {HEAT.map((c) => <i key={c} style={{ background: c }} />)} More</div>
    </>
  );
}

export function Spark({ values }: { values: number[] }) {
  if (values.length < 2) return null;
  const low = Math.min(...values);
  const range = Math.max(...values) - low || 1;
  const points = values.map((v, i) => `${1 + (i * 68) / (values.length - 1)},${19 - ((v - low) / range) * 17}`);
  const up = values[values.length - 1] >= values[0];
  return (
    <svg className="spark" viewBox="0 0 70 21" aria-hidden="true">
      <polyline points={points.join(" ")} stroke={up ? "#57d3a1" : "#e58188"} strokeWidth="1.7" fill="none" />
    </svg>
  );
}
