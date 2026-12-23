import { notFound } from "next/navigation";
import { Bar, Card, Header, Metric, Person, Table } from "@/components/ui";
import { canEdit, editingEnabled } from "@/lib/auth";
import { noonOf } from "@/lib/format";
import { i18n } from "@/lib/locale";
import { viewer } from "@/lib/params";
import { getTournament, pairingsOf, standings, leaders, type Pairing } from "@/lib/tournaments";
import { resultAction } from "../actions";
import { DeleteButton, UnlockForm } from "../forms";

const CHOICES = [["1-0", "1–0"], ["draw", "½–½"], ["0-1", "0–1"], ["", "–"]] as const;
const shown = (result: Pairing["result"]) => CHOICES.find(([key]) => key === (result ?? ""))![1];

export default async function TournamentPage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const tournament = Number.isInteger(id) ? getTournament(id) : undefined;
  if (!tournament) notFound();
  const { t, fmt, formatDate } = await i18n();
  const editor = await canEdit();
  const me = await viewer();
  const pairings = pairingsOf(id);
  const table = standings(pairings);
  const first = leaders(table);
  const played = pairings.filter((p) => p.result).length;
  const done = played === pairings.length;
  const rounds = [...new Set(pairings.map((p) => p.round))];
  const myPosition = table.findIndex((row) => row.name === me);
  return (
    <>
      <Header title={tournament.name} text={`${formatDate(noonOf(tournament.date))} · ${tournament.time_control} · ${t.tournaments.roundRobin}`}>
        <span className={done ? "pill" : "pill neutral"}>{done ? t.tournaments.completed : t.tournaments.running}</span>
      </Header>
      <div className="grid3">
        <Metric name={done ? t.tournaments.champion(first.length) : t.tournaments.leader} value={played ? first.join(" & ") : "—"} note={played ? t.tournaments.points(fmt(table[0].points)) : t.tournaments.noResults} />
        <Metric name={t.tournaments.played} value={`${played} / ${pairings.length}`} />
        <Metric name={t.tournaments.position} value={myPosition < 0 ? "—" : `#${table[myPosition].rank}`} note={myPosition < 0 ? t.tournaments.notPlaying(me) : t.tournaments.points(fmt(table[myPosition].points))} />
      </div>
      <div className="widegrid">
        <Card title={t.tournaments.standings} note={t.tournaments.scoring}>
          <Table
            heads={["#", t.player, t.tournaments.w, t.tournaments.d, t.tournaments.l, t.tournaments.pts]}
            rows={table.map((row) => [row.rank, <Person key={row.name} name={row.name} me={me} />, row.wins, row.draws, row.losses, <span key="pts" className="good">{fmt(row.points)}</span>])}
          />
        </Card>
        <Card title={t.tournaments.earned} note={t.tournaments.maximum(table.length - 1)}>
          {table.map((row) => <Bar key={row.name} name={row.name} value={row.points} max={table.length - 1} />)}
        </Card>
      </div>
      {rounds.map((round) => (
        <div key={round}>
          <Card title={t.tournaments.round(round)} note={t.tournaments.whiteBlack}>
            <Table
              heads={[t.tournaments.match, t.tournaments.result]}
              rows={pairings.filter((p) => p.round === round).map((p) => [
                `${p.white} – ${p.black}`,
                editor ? (
                  <form key={p.id} action={resultAction} className="results">
                    <input type="hidden" name="pairing" value={p.id} />
                    {CHOICES.map(([key, text]) => (
                      <button key={key} className="btn quiet" name="result" value={key} aria-pressed={key !== "" && p.result === key} aria-label={key ? text : t.tournaments.clearResult}>{key ? text : t.tournaments.clear}</button>
                    ))}
                  </form>
                ) : shown(p.result),
              ])}
            />
          </Card>
          <div className="spacer" />
        </div>
      ))}
      {editor ? <DeleteButton tournament={id} /> : editingEnabled() && <Card title={t.tournaments.enter}><UnlockForm /></Card>}
    </>
  );
}
