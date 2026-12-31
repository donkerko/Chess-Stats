import Link from "next/link";
import { i18n } from "@/lib/locale";
import { Picker } from "@/components/controls";
import { Bar, Card, COLORS, Header, Metric, Stack, Table } from "@/components/ui";
import { percent } from "@/lib/format";
import { readParams, type SearchParams } from "@/lib/params";
import { findPlayer, MODES, PLAYERS } from "@/lib/players";
import { isMode, matches } from "@/lib/stats";

const PAGE = 25;
const RESULTS = ["Win", "Loss", "Draw"];

export default async function Matches({ searchParams }: { searchParams: SearchParams }) {
  const { t, fmt, signed, pct, formatDate } = await i18n();
  const params = await readParams(searchParams);
  const player = findPlayer(params.player)?.name;
  const result = player && RESULTS.includes(params.result ?? "") ? params.result : undefined;
  const mode = isMode(params.mode) ? params.mode : undefined;
  const clubOnly = params.club === "1";
  const page = Math.max(1, Math.floor(Number(params.page)) || 1);
  const { games, summary } = matches({ player, result, mode, clubOnly }, PAGE, (page - 1) * PAGE);

  const count = (test: (row: (typeof summary)[number]) => boolean) => summary.filter(test).reduce((n, row) => n + row.games, 0);
  const total = count(() => true);
  const query = { ...(player && { player }), ...(mode && { mode }), ...(result && { result }), ...(clubOnly && { club: "1" }) };
  const byMode = MODES.map((m) => count((row) => row.mode === m));
  return (
    <>
      <Header title={t.nav.matches} text={t.matches.text}>
        <div className="controls">
          <Picker param="player" title={t.matches.byPlayer} value={player ?? ""} options={[["", t.matches.allPlayers], ...PLAYERS.map((p) => [p.name, p.name] as [string, string])]} />
          <Picker param="mode" title={t.matches.byFormat} value={mode ?? ""} options={[["", t.matches.allFormats], ...MODES.map((m) => [m, t.modes[m]] as [string, string])]} />
          <Picker param="club" title={t.matches.byOpponent} value={clubOnly ? "1" : ""} options={[["", t.matches.allOpponents], ["1", t.matches.clubOnly]]} />
        </div>
      </Header>
      <div className="grid3">
        <Metric name={t.matches.games} value={fmt(total)} note={t.matches.matching} />
        <Metric name={t.matches.rapidShare} value={pct(percent(byMode[0], total))} note={t.matches.ofMatching} />
        <Metric name={t.winRate} value={player ? pct(percent(count((r) => r.result === "Win"), total)) : "—"} note={player ?? t.matches.pickPlayer} />
      </div>
      <Card title={t.matches.games} note={t.matches.newest}>
        {player && (
          <nav className="filters" style={{ width: "fit-content", marginBottom: 14 }} aria-label={t.matches.result}>
            {["All", ...RESULTS].map((r) => (
              <Link key={r} scroll={false} aria-current={(result ?? "All") === r} href={{ pathname: "/matches", query: { ...query, result: r === "All" ? "" : r } }}>{r === "All" ? t.matches.all : t.results[r as keyof typeof t.results]}</Link>
            ))}
          </nav>
        )}
        <Table
          heads={[t.matches.date, t.matches.match, t.matches.format, t.matches.result, t.matches.change]}
          empty={t.matches.none}
          rows={games.map((g) => [
            formatDate(g.end_time),
            <a key="match" href={g.url} target="_blank" rel="noreferrer"><strong>{g.username}</strong><div className="fine">{t.matches.vs} {g.opponent}</div></a>,
            t.modes[g.mode],
            <span key="result" className={`pill ${g.result === "Loss" ? "loss" : g.result === "Draw" ? "neutral" : ""}`}>{t.results[g.result]}</span>,
            g.change == null ? "—" : signed(g.change),
          ])}
        />
        <div className="pager">
          <span>{page > 1 && <Link href={{ pathname: "/matches", query: { ...query, page: page - 1 } }}>{t.matches.newer}</Link>}</span>
          <span>{t.matches.page(page, fmt(Math.max(1, Math.ceil(total / PAGE))))}</span>
          <span>{page * PAGE < total && <Link href={{ pathname: "/matches", query: { ...query, page: page + 1 } }}>{t.matches.older}</Link>}</span>
        </div>
      </Card>
      <div className="spacer" />
      <div className="grid2">
        <Card title={t.matches.gamesByFormat}>
          {MODES.map((m, i) => <Bar key={m} name={t.modes[m]} value={byMode[i]} max={Math.max(...byMode)} color={COLORS[i]} />)}
        </Card>
        <Card title={t.matches.distribution} note={player ?? t.matches.pickPlayer}>
          {player ? (
            <>
              <div className="matchstats">
                {RESULTS.map((r) => <div key={r}><strong>{fmt(count((row) => row.result === r))}</strong>{t.resultPlural[r as keyof typeof t.results]}</div>)}
              </div>
              <Stack parts={[[count((r) => r.result === "Win"), "var(--green)", t.wins], [count((r) => r.result === "Loss"), "var(--loss)", t.losses], [count((r) => r.result === "Draw"), "var(--draw)", t.draws]]} />
            </>
          ) : <p>{t.matches.needsPlayer}</p>}
        </Card>
      </div>
    </>
  );
}
