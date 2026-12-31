import { i18n } from "@/lib/locale";
import { Heatmap } from "@/components/charts";
import { Bar, Card, COLORS, Header, Metric } from "@/components/ui";
import { noonOf } from "@/lib/format";
import { viewer } from "@/lib/params";
import { PLAYERS } from "@/lib/players";
import { dailyActivity, recentCounts } from "@/lib/stats";

export default async function Activity() {
  const { t, fmt, formatDate } = await i18n();
  const me = await viewer();
  const days = dailyActivity();
  const month = days.slice(-30).reduce((n, d) => n + d.games, 0);
  const counts = recentCounts(30);
  const active = PLAYERS.map((p) => ({ name: p.name, games: counts.find((c) => c.username === p.name)?.games ?? 0 })).sort((a, b) => b.games - a.games);
  // Days start on a Monday, so the position gives the weekday and the week.
  const weekdays = t.weekdays.map((_, i) => days.filter((_, j) => j % 7 === i).reduce((n, d) => n + d.games, 0));
  const weeks = Array.from({ length: 16 }, (_, w) => days.slice(w * 7, w * 7 + 7).reduce((n, d) => n + d.games, 0));
  const peak = Math.max(...weekdays);
  const tallest = Math.max(1, ...weeks);
  return (
    <>
      <Header title={t.activity.title} text={t.activity.text} />
      <div className="grid3">
        <Metric name={t.activity.games30} value={fmt(month)} note={t.activity.wholeClub} />
        <Metric name={t.activity.mostActive} value={active[0].games ? active[0].name : "—"} note={`${t.games(active[0].games, fmt(active[0].games))} · ${t.last30Short}`} />
        <Metric name={t.activity.peakDay} value={peak ? t.weekdays[weekdays.indexOf(peak)] : "—"} note={t.last16} />
      </div>
      <Card title={t.activity.calendar} note={t.weeks16}><Heatmap days={days} /></Card>
      <div className="spacer" />
      <div className="grid2">
        <Card title={t.activity.weekly} note={t.activity.weeklyNote(fmt(Math.max(...weeks)))}>
          <svg className="plot" viewBox="0 0 360 150" role="img" aria-label={t.activity.weeklyLabel}>
            {weeks.map((games, i) => (
              <rect key={i} x={8 + i * 22} y={140 - (games / tallest) * 130} width="14" height={(games / tallest) * 130} rx="2" fill={i === 15 ? "var(--heat2)" : "var(--green)"} data-tip={`${t.activity.weekOf(formatDate(noonOf(days[i * 7].day)))}\n${t.games(games, fmt(games))}`} />
            ))}
            <path d="M4 141H356" className="gridline" />
          </svg>
        </Card>
        <Card title={t.activity.players} note={t.last30}>
          {active.map((p) => <Bar key={p.name} name={p.name} value={p.games} tip={`${p.name}: ${t.games(p.games, fmt(p.games))}`} max={active[0].games} color={p.name === me ? COLORS[1] : COLORS[0]} />)}
        </Card>
      </div>
      <Card title={t.activity.weekday} note={t.last16}>
        {t.weekdays.map((day, i) => <Bar key={day} name={day} value={weekdays[i]} tip={`${day}: ${t.games(weekdays[i], fmt(weekdays[i]))}`} max={peak} />)}
      </Card>
    </>
  );
}
