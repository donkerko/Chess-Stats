import { Spark } from "@/components/charts";
import { RatingChart } from "@/components/rating-chart";
import { Bar, Card, COLORS, Header, label, Metric, ModeTabs, PeriodTabs, Person, Table } from "@/components/ui";
import { fmt, signed } from "@/lib/format";
import { periodFrom, PERIODS } from "@/lib/periods";
import { modeFrom, readParams, type SearchParams, viewer } from "@/lib/params";
import { members, ranked, ratingHistory, trend } from "@/lib/stats";

export default async function Leaderboard({ searchParams }: { searchParams: SearchParams }) {
  const params = await readParams(searchParams);
  const mode = modeFrom(params.mode);
  const period = periodFrom(params.period, "30d");
  const { name: periodName } = PERIODS[period];
  const me = await viewer();
  const list = ranked(members(), mode).map((p) => ({ ...p, ...trend(p.name, mode, period) }));
  const rise = [...list].sort((a, b) => (b.change ?? -Infinity) - (a.change ?? -Infinity))[0];
  const top = list[0].ratings[mode];
  return (
    <>
      <Header title="Leaderboard" text="League standings across every chess format."><div className="controls">
          <PeriodTabs path="/leaderboard" period={period} params={params} />
          <ModeTabs path="/leaderboard" mode={mode} params={params} />
        </div></Header>
      <div className="grid3">
        <Metric name="League leader" value={fmt(top)} note={top != null && list[0].name} />
        <Metric name="Your league position" value={`#${list.findIndex((p) => p.name === me) + 1}`} note={`${me} · ${label(mode)}`} />
        <Metric name="Biggest rise" value={rise.change == null ? "—" : signed(rise.change)} note={rise.change != null && `${rise.name} · ${periodName}`} />
      </div>
      <div className="widegrid">
        <Card title="Current standings" note={`Change: ${periodName.toLowerCase()}`}>
          <Table
            heads={["Rank", "Player", "Rating", "Change", "Trend"]}
            rows={list.map((p, i) => [
              i === 0 ? <span key="rank" className="gold">♛ 1</span> : i + 1,
              <Person key="player" name={p.name} me={me} />,
              <strong key="rating">{fmt(p.ratings[mode])}</strong>,
              p.change == null ? "—" : <span key="change" className={p.change >= 0 ? "good" : "bad"}>{signed(p.change)}</span>,
              <Spark key="spark" values={p.values} period={periodName} />,
            ])}
          />
        </Card>
        <Card title="Rating distribution" note={label(mode)}>
          {list.map((p) => <Bar key={p.name} name={p.name} value={p.ratings[mode]} max={top ?? 0} color={p.name === me ? COLORS[1] : COLORS[0]} />)}
        </Card>
      </div>
      <Card title="Rating race" note={`Top three · ${periodName.toLowerCase()}`}><RatingChart {...ratingHistory(list.slice(0, 3).map((p) => p.name), mode, period)} /></Card>
    </>
  );
}
