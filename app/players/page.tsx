import { i18n } from "@/lib/locale";
import { Heatmap } from "@/components/charts";
import { RatingChart } from "@/components/rating-chart";
import { Picker } from "@/components/controls";
import { Avatar, Bar, Card, COLORS, Donut, Header, Metric, ModeTabs, PeriodTabs, Table } from "@/components/ui";
import { percent } from "@/lib/format";
import { periodFrom } from "@/lib/periods";
import { modeFrom, readParams, type SearchParams, viewer } from "@/lib/params";
import { findPlayer, MODES, PLAYERS } from "@/lib/players";
import { dailyActivity, members, openings, ratingHistory, totalGames } from "@/lib/stats";

export default async function Players({ searchParams }: { searchParams: SearchParams }) {
  const format = await i18n();
  const { t, fmt, pct } = format;
  const params = await readParams(searchParams);
  const mode = modeFrom(params.mode);
  const period = periodFrom(params.period, "6m");
  const me = await viewer();
  const name = findPlayer(params.player)?.name ?? me;
  const player = members().find((p) => p.name === name)!;
  return (
    <>
      <Header title={t.players.title} text={t.players.text}>
        <Picker param="player" title={t.players.select} value={name} options={PLAYERS.map((p) => [p.name, p.name])} />
      </Header>
      <div className="profilehead">
        <Avatar name={name} />
        <div>
          <strong>{name}</strong>
          <p><a href={`https://www.chess.com/member/${name}`} target="_blank" rel="noreferrer">{t.players.profile} ↗</a>{name === me && ` · ${t.you}`}</p>
        </div>
      </div>
      <div className="grid3">
        <Metric name={t.players.modeRating(t.modes[mode])} value={fmt(player.ratings[mode])} note={t.currentRating} />
        <Metric name={t.players.ratedGames} value={fmt(totalGames(player))} note={t.players.combined} />
        <Metric name={t.winRate} value={pct(percent(player.wins, totalGames(player)))} note={t.acrossFormats} />
      </div>
      <div className="widegrid">
        <Card title={t.ratingProgression}>
          <div className="controls">
            <ModeTabs path="/players" mode={mode} params={params} />
            <PeriodTabs path="/players" period={period} params={params} />
          </div>
          <div className="spacer" />
          <RatingChart {...ratingHistory([name], mode, period, format)} />
        </Card>
        <Card title={t.players.outcomes} note={t.allFormats}><Donut record={player} /></Card>
      </div>
      <div className="grid2">
        <div>
          <Card title={t.players.byFormat} note={t.players.current}>
            {MODES.map((m) => <Bar key={m} name={t.modes[m]} value={player.ratings[m]} max={Math.max(...MODES.map((x) => player.ratings[x] ?? 0))} />)}
          </Card>
          <div className="spacer" />
          <Card title={t.matches.gamesByFormat} note={t.players.ratedGames}>
            {MODES.map((m, i) => <Bar key={m} name={t.modes[m]} value={player.games[m]} max={Math.max(...Object.values(player.games))} color={COLORS[i]} />)}
          </Card>
        </div>
        <Card title={t.players.playing} note={t.weeks16}><Heatmap days={dailyActivity(name)} /></Card>
      </div>
      <Card title={t.players.openings} note={t.players.mostPlayed}>
        <Table
          heads={[t.players.opening, t.players.color, t.players.gamesHead, t.winRate, ""]}
          rows={openings(name).map((o) => {
            const rate = percent(o.wins, o.games);
            return [o.opening, t.colors[o.color], fmt(o.games), pct(rate), <div className="track" key="bar" data-tip={`${o.opening} (${t.colors[o.color]})\n${t.players.winsIn(fmt(o.wins), fmt(o.games))}`}><div className="fill" style={{ width: `${rate}%` }} /></div>];
          })}
        />
      </Card>
    </>
  );
}
