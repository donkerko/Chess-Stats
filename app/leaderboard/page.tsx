import { RatingChart, Spark } from "@/components/charts";
import { Bar, Card, COLORS, Header, label, Metric, ModeTabs, Person, Table } from "@/components/ui";
import { fmt, signed } from "@/lib/format";
import { modeFrom, readParams, type SearchParams, viewer } from "@/lib/params";
import { change30d, members, monthlyRatings, ranked, recentRatings } from "@/lib/stats";

export default async function Leaderboard({ searchParams }: { searchParams: SearchParams }) {
  const mode = modeFrom((await readParams(searchParams)).mode);
  const me = await viewer();
  const list = ranked(members(), mode).map((p) => ({ ...p, change: change30d(p.name, mode) }));
  const rise = [...list].sort((a, b) => (b.change ?? -Infinity) - (a.change ?? -Infinity))[0];
  const top = list[0].ratings[mode];
  return (
    <>
      <Header title="Leaderboard" text="League standings across every chess format."><ModeTabs path="/leaderboard" mode={mode} /></Header>
      <div className="grid3">
        <Metric name="League leader" value={fmt(top)} note={top != null && list[0].name} />
        <Metric name="Your league position" value={`#${list.findIndex((p) => p.name === me) + 1}`} note={`${me} · ${label(mode)}`} />
        <Metric name="Biggest rise" value={rise.change == null ? "—" : signed(rise.change)} note={rise.change != null && `${rise.name} · 30 days`} />
      </div>
      <div className="widegrid">
        <Card title="Current standings">
          <Table
            heads={["Rank", "Player", "Rating", "30d Δ", "Last 30 games"]}
            rows={list.map((p, i) => [
              i === 0 ? <span key="rank" className="gold">♛ 1</span> : i + 1,
              <Person key="player" name={p.name} me={me} />,
              <strong key="rating">{fmt(p.ratings[mode])}</strong>,
              p.change == null ? "—" : <span key="change" className={p.change >= 0 ? "good" : "bad"}>{signed(p.change)}</span>,
              <Spark key="spark" values={recentRatings(p.name, mode)} />,
            ])}
          />
        </Card>
        <Card title="Rating distribution" note={label(mode)}>
          {list.map((p) => <Bar key={p.name} name={p.name} value={p.ratings[mode]} max={top ?? 0} color={p.name === me ? COLORS[1] : COLORS[0]} />)}
        </Card>
      </div>
      <Card title="Rating race" note="Top three · 6 months"><RatingChart {...monthlyRatings(list.slice(0, 3).map((p) => p.name), mode)} /></Card>
    </>
  );
}
