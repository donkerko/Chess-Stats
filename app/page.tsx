import { i18n } from "@/lib/locale";
import { Heatmap } from "@/components/charts";
import { RatingChart } from "@/components/rating-chart";
import { Avatar, Bar, Card, COLORS, Header, Metric, ModeTabs, PeriodTabs } from "@/components/ui";
import { periodFrom } from "@/lib/periods";
import { modeFrom, readParams, type SearchParams, viewer } from "@/lib/params";
import { dailyActivity, members, ranked, ratingHistory } from "@/lib/stats";

export default async function Overview({ searchParams }: { searchParams: SearchParams }) {
  const format = await i18n();
  const { t, fmt } = format;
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
      <Header title={t.overview.title} text={t.overview.text}><ModeTabs path="/" mode={mode} params={params} /></Header>
      <div className="grid3">
        <Metric name={t.overview.members} value={list.length} note={t.acrossFormats} />
        <Metric name={t.overview.yourRating} value={fmt(myRating)} note={t.modes[mode]} />
        <Metric name={t.overview.gap} value={fmt(gap)} note={position === 0 ? t.overview.aheadOf(rival.name) : t.overview.to(rival.name)} />
      </div>
      <div className="widegrid">
        <Card title={t.ratingProgression}>
          <PeriodTabs path="/" period={period} params={params} />
          <div className="spacer" />
          <RatingChart {...ratingHistory([me, rival.name], mode, period, format)} />
        </Card>
        <Card title={t.nav.leaderboard} note={t.modes[mode]}>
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
        <Card title={t.overview.groupActivity} note={t.weeks16}><Heatmap days={dailyActivity()} /></Card>
        <Card title={t.overview.rivalry} note={t.currentRatings}>
          <Bar name={me} value={myRating} max={max} />
          <Bar name={rival.name} value={rivalRating} max={max} color={COLORS[1]} />
        </Card>
      </div>
    </>
  );
}
