import { gamesTip, Heatmap } from "@/components/charts";
import { Bar, Card, COLORS, Header, Metric } from "@/components/ui";
import { formatDate } from "@/lib/format";
import { viewer } from "@/lib/params";
import { PLAYERS } from "@/lib/players";
import { dailyActivity, recentCounts } from "@/lib/stats";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default async function Activity() {
  const me = await viewer();
  const days = dailyActivity();
  const month = days.slice(-30).reduce((n, d) => n + d.games, 0);
  const counts = recentCounts(30);
  const active = PLAYERS.map((p) => ({ name: p.name, games: counts.find((c) => c.username === p.name)?.games ?? 0 })).sort((a, b) => b.games - a.games);
  // Days start on a Monday, so the position gives the weekday and the week.
  const weekdays = WEEKDAYS.map((_, i) => days.filter((_, j) => j % 7 === i).reduce((n, d) => n + d.games, 0));
  const weeks = Array.from({ length: 16 }, (_, w) => days.slice(w * 7, w * 7 + 7).reduce((n, d) => n + d.games, 0));
  const peak = Math.max(...weekdays);
  const tallest = Math.max(1, ...weeks);
  return (
    <>
      <Header title="League activity" text="When the club plays, and who is most active." />
      <div className="grid3">
        <Metric name="Games, last 30 days" value={month} note="Whole club" />
        <Metric name="Most active" value={active[0].games ? active[0].name : "—"} note={`${active[0].games} games · 30 days`} />
        <Metric name="Peak day" value={peak ? WEEKDAYS[weekdays.indexOf(peak)] : "—"} note="Last 16 weeks" />
      </div>
      <Card title="League activity calendar" note="16 weeks"><Heatmap days={days} /></Card>
      <div className="spacer" />
      <div className="grid2">
        <Card title="Weekly games" note={`Last 16 weeks · best week ${Math.max(...weeks)}`}>
          <svg className="plot" viewBox="0 0 360 150" role="img" aria-label="Games per week">
            {weeks.map((games, i) => (
              <rect key={i} x={8 + i * 22} y={140 - (games / tallest) * 130} width="14" height={(games / tallest) * 130} rx="2" fill={i === 15 ? "var(--heat2)" : "var(--green)"} data-tip={`Week of ${formatDate(Date.parse(`${days[i * 7].day}T12:00:00Z`) / 1000)}\n${gamesTip(games)}`} />
            ))}
            <path d="M4 141H356" className="gridline" />
          </svg>
        </Card>
        <Card title="Most active players" note="Last 30 days">
          {active.map((p) => <Bar key={p.name} name={p.name} value={p.games} tip={`${p.name}: ${gamesTip(p.games)}`} max={active[0].games} color={p.name === me ? COLORS[1] : COLORS[0]} />)}
        </Card>
      </div>
      <Card title="Activity by weekday" note="Last 16 weeks">
        {WEEKDAYS.map((day, i) => <Bar key={day} name={day} value={weekdays[i]} tip={`${day}: ${gamesTip(weekdays[i])}`} max={peak} />)}
      </Card>
    </>
  );
}
