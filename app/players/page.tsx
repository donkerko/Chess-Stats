import { Heatmap } from "@/components/charts";
import { RatingChart } from "@/components/rating-chart";
import { Picker } from "@/components/controls";
import { Avatar, Bar, Card, Donut, Header, label, Metric, ModeTabs, PeriodTabs, Table } from "@/components/ui";
import { fmt, percent } from "@/lib/format";
import { periodFrom } from "@/lib/periods";
import { modeFrom, readParams, type SearchParams, viewer } from "@/lib/params";
import { findPlayer, MODES, PLAYERS } from "@/lib/players";
import { dailyActivity, members, openings, ratingHistory, totalGames } from "@/lib/stats";

export default async function Players({ searchParams }: { searchParams: SearchParams }) {
  const params = await readParams(searchParams);
  const mode = modeFrom(params.mode);
  const period = periodFrom(params.period, "6m");
  const me = await viewer();
  const name = findPlayer(params.player)?.name ?? me;
  const player = members().find((p) => p.name === name)!;
  return (
    <>
      <Header title="Player analytics" text="Performance, form and playing patterns.">
        <Picker param="player" title="Select player" value={name} options={PLAYERS.map((p) => [p.name, p.name])} />
      </Header>
      <div className="profilehead">
        <Avatar name={name} />
        <div>
          <strong>{name}</strong>
          <p><a href={`https://www.chess.com/member/${name}`} target="_blank" rel="noreferrer">Chess.com profile ↗</a>{name === me && " · You"}</p>
        </div>
      </div>
      <div className="grid3">
        <Metric name={`${label(mode)} rating`} value={fmt(player.ratings[mode])} note="Current rating" />
        <Metric name="Rated games" value={fmt(totalGames(player))} note="Combined record" />
        <Metric name="Win rate" value={`${percent(player.wins, totalGames(player))}%`} note="Across all formats" />
      </div>
      <div className="widegrid">
        <Card title="Rating progression">
          <div className="controls">
            <ModeTabs path="/players" mode={mode} params={params} />
            <PeriodTabs path="/players" period={period} params={params} />
          </div>
          <div className="spacer" />
          <RatingChart {...ratingHistory([name], mode, period)} />
        </Card>
        <Card title="Game outcomes" note="All formats"><Donut record={player} /></Card>
      </div>
      <div className="grid2">
        <Card title="Rating by format" note="Current">
          {MODES.map((m) => <Bar key={m} name={label(m)} value={player.ratings[m]} max={Math.max(...MODES.map((x) => player.ratings[x] ?? 0))} />)}
        </Card>
        <Card title="Playing activity" note="16 weeks"><Heatmap days={dailyActivity(name)} /></Card>
      </div>
      <Card title="Opening repertoire" note="Most played">
        <Table
          heads={["Opening", "Color", "Games", "Win rate", ""]}
          rows={openings(name).map((o) => {
            const rate = percent(o.wins, o.games);
            return [o.opening, label(o.color), fmt(o.games), `${rate}%`, <div className="track" key="bar" data-tip={`${o.opening} (${o.color})\n${fmt(o.wins)} wins in ${fmt(o.games)} games`}><div className="fill" style={{ width: `${rate}%` }} /></div>];
          })}
        />
      </Card>
    </>
  );
}
