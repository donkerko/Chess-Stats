import Link from "next/link";
import { Picker } from "@/components/controls";
import { Bar, Card, COLORS, Header, label, Metric, Stack, Table } from "@/components/ui";
import { fmt, formatDate, percent, signed } from "@/lib/format";
import { readParams, type SearchParams } from "@/lib/params";
import { findPlayer, MODES, PLAYERS } from "@/lib/players";
import { isMode, matches } from "@/lib/stats";

const PAGE = 25;
const RESULTS = ["Win", "Loss", "Draw"];

export default async function Matches({ searchParams }: { searchParams: SearchParams }) {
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
      <Header title="Match history" text="Every game the club has played on Chess.com.">
        <div className="controls">
          <Picker param="player" title="Filter by player" value={player ?? ""} options={[["", "All players"], ...PLAYERS.map((p) => [p.name, p.name] as [string, string])]} />
          <Picker param="mode" title="Filter by format" value={mode ?? ""} options={[["", "All formats"], ...MODES.map((m) => [m, label(m)] as [string, string])]} />
          <Picker param="club" title="Filter by opponent" value={clubOnly ? "1" : ""} options={[["", "All opponents"], ["1", "Club members only"]]} />
        </div>
      </Header>
      <div className="grid3">
        <Metric name="Games" value={fmt(total)} note="Matching the filters" />
        <Metric name="Rapid share" value={`${percent(byMode[0], total)}%`} note="Of matching games" />
        <Metric name="Win rate" value={player ? `${percent(count((r) => r.result === "Win"), total)}%` : "—"} note={player ?? "Pick a player"} />
      </div>
      <Card title="Games" note="Newest first">
        {player && (
          <nav className="filters" style={{ width: "fit-content", marginBottom: 14 }} aria-label="Result">
            {["All", ...RESULTS].map((r) => (
              <Link key={r} scroll={false} aria-current={(result ?? "All") === r} href={{ pathname: "/matches", query: { ...query, result: r === "All" ? "" : r } }}>{r}</Link>
            ))}
          </nav>
        )}
        <Table
          heads={["Date", "Match", "Format", "Result", "Rating Δ"]}
          empty="No matching games."
          rows={games.map((g) => [
            formatDate(g.end_time),
            <a key="match" href={g.url} target="_blank" rel="noreferrer"><strong>{g.username}</strong><div className="fine">vs {g.opponent}</div></a>,
            label(g.mode),
            <span key="result" className={`pill ${g.result === "Loss" ? "loss" : g.result === "Draw" ? "neutral" : ""}`}>{g.result}</span>,
            g.change == null ? "—" : signed(g.change),
          ])}
        />
        <div className="pager">
          <span>{page > 1 && <Link href={{ pathname: "/matches", query: { ...query, page: page - 1 } }}>← Newer</Link>}</span>
          <span>Page {page} of {fmt(Math.max(1, Math.ceil(total / PAGE)))}</span>
          <span>{page * PAGE < total && <Link href={{ pathname: "/matches", query: { ...query, page: page + 1 } }}>Older →</Link>}</span>
        </div>
      </Card>
      <div className="spacer" />
      <div className="grid2">
        <Card title="Games by format">
          {MODES.map((m, i) => <Bar key={m} name={label(m)} value={byMode[i]} max={Math.max(...byMode)} color={COLORS[i]} />)}
        </Card>
        <Card title="Result distribution" note={player ?? "Pick a player"}>
          {player ? (
            <>
              <div className="matchstats">
                {RESULTS.map((r) => <div key={r}><strong>{fmt(count((row) => row.result === r))}</strong>{r === "Loss" ? "Losses" : `${r}s`}</div>)}
              </div>
              <Stack parts={[[count((r) => r.result === "Win"), "var(--green)", "Wins"], [count((r) => r.result === "Loss"), "var(--loss)", "Losses"], [count((r) => r.result === "Draw"), "var(--draw)", "Draws"]]} />
            </>
          ) : <p>Wins and losses depend on whose side you look from.</p>}
        </Card>
      </div>
    </>
  );
}
