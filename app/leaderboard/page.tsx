import { i18n } from "@/lib/locale";
import { Spark } from "@/components/charts";
import { RatingChart } from "@/components/rating-chart";
import { Bar, Card, COLORS, Header, Metric, ModeTabs, PeriodTabs, Person, Table } from "@/components/ui";
import { periodFrom } from "@/lib/periods";
import { modeFrom, readParams, type SearchParams, viewer } from "@/lib/params";
import { members, ranked, ratingHistory, trend } from "@/lib/stats";

export default async function Leaderboard({ searchParams }: { searchParams: SearchParams }) {
  const format = await i18n();
  const { t, fmt, signed } = format;
  const params = await readParams(searchParams);
  const mode = modeFrom(params.mode);
  const period = periodFrom(params.period, "30d");
  const periodName = t.periods[period].name;
  const me = await viewer();
  const list = ranked(members(), mode).map((p) => ({ ...p, ...trend(p.name, mode, period) }));
  const rise = [...list].sort((a, b) => (b.change ?? -Infinity) - (a.change ?? -Infinity))[0];
  const top = list[0].ratings[mode];
  return (
    <>
      <Header title={t.nav.leaderboard} text={t.leaderboard.text}><div className="controls">
          <PeriodTabs path="/leaderboard" period={period} params={params} />
          <ModeTabs path="/leaderboard" mode={mode} params={params} />
        </div></Header>
      <div className="grid3">
        <Metric name={t.leaderboard.leader} value={fmt(top)} note={top != null && list[0].name} />
        <Metric name={t.leaderboard.position} value={`#${list.findIndex((p) => p.name === me) + 1}`} note={`${me} · ${t.modes[mode]}`} />
        <Metric name={t.leaderboard.rise} value={rise.change == null ? "—" : signed(rise.change)} note={rise.change != null && `${rise.name} · ${periodName}`} />
      </div>
      <div className="widegrid">
        <Card title={t.leaderboard.standings} note={t.leaderboard.changeNote(periodName)}>
          <Table
            heads={[t.leaderboard.rank, t.player, t.rating, t.leaderboard.change, t.leaderboard.trend]}
            rows={list.map((p, i) => [
              i === 0 ? <span key="rank" className="gold">♛ 1</span> : i + 1,
              <Person key="player" name={p.name} me={me} />,
              <strong key="rating">{fmt(p.ratings[mode])}</strong>,
              p.change == null ? "—" : <span key="change" className={p.change >= 0 ? "good" : "bad"}>{signed(p.change)}</span>,
              <Spark key="spark" values={p.values} period={periodName} />,
            ])}
          />
        </Card>
        <Card title={t.leaderboard.distribution} note={t.modes[mode]}>
          {list.map((p) => <Bar key={p.name} name={p.name} value={p.ratings[mode]} max={top ?? 0} color={p.name === me ? COLORS[1] : COLORS[0]} />)}
        </Card>
      </div>
      <Card title={t.ratingRace} note={t.leaderboard.topThree(periodName)}><RatingChart {...ratingHistory(list.slice(0, 3).map((p) => p.name), mode, period, format)} /></Card>
    </>
  );
}
