import { Heatmap } from "@/components/charts";
import { RatingChart } from "@/components/rating-chart";
import { Avatar, Bar, Card, COLORS, Header, label, Metric, ModeTabs, PeriodTabs } from "@/components/ui";
import { fmt } from "@/lib/format";
import { periodFrom } from "@/lib/periods";
import { modeFrom, readParams, type SearchParams, viewer } from "@/lib/params";
import { dailyActivity, members, ranked, ratingHistory } from "@/lib/stats";

export default async function Overview({ searchParams }: { searchParams: SearchParams }) {
  const params = await readParams(searchParams);
  const mode = modeFrom(params.mode);
  const period = periodFrom(params.period, "6m");
  const me = await viewer();
  const list = ranked(members(), mode);
  const mine = list.find((p) => p.name === me)!;
  const position = list.indexOf(mine);
  // The player just above, or the runner-up when already leading.
  const rival = list[position === 0 ? 1 : position - 1];
  const myRating = mine.ratings[mode];
  const rivalRating = rival.ratings[mode];
  const gap = myRating != null && rivalRating != null ? Math.abs(rivalRating - myRating) : null;
  const max = Math.max(myRating ?? 0, rivalRating ?? 0);
  return (
    <>
      <Header title="League overview" text="Progress, rankings and rivalries."><ModeTabs path="/" mode={mode} params={params} /></Header>
      <div className="grid3">
        <Metric name="League members" value={list.length} note="Across all formats" />
        <Metric name="Your rating" value={fmt(myRating)} note={label(mode)} />
        <Metric name="Rating gap" value={fmt(gap)} note={position === 0 ? `Ahead of ${rival.name}` : `To ${rival.name}`} />
      </div>
      <div className="widegrid">
        <Card title="Rating progression">
          <PeriodTabs path="/" period={period} params={params} />
          <div className="spacer" />
          <RatingChart {...ratingHistory([me, rival.name], mode, period)} />
        </Card>
        <Card title="Leaderboard" note={label(mode)}>
          {list.map((p, i) => (
            <div className="activityrow" key={p.name}>
              <span className="rank">{i + 1}</span><Avatar name={p.name} />
              <div className={p.name === me ? "details me" : "details"}>{p.name}</div>
              <strong>{fmt(p.ratings[mode])}</strong>
            </div>
          ))}
        </Card>
      </div>
      <div className="grid2">
        <Card title="Group activity" note="16 weeks"><Heatmap days={dailyActivity()} /></Card>
        <Card title="Rivalry spotlight" note="Current ratings">
          <Bar name={me} value={myRating} max={max} />
          <Bar name={rival.name} value={rivalRating} max={max} color={COLORS[1]} />
        </Card>
      </div>
    </>
  );
}
