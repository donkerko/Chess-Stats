import { notFound } from "next/navigation";
import { Bar, Card, Header, Metric, Person, Table } from "@/components/ui";
import { canEdit, editingEnabled } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { viewer } from "@/lib/params";
import { getTournament, pairingsOf, standings, type Pairing } from "@/lib/tournaments";
import { resultAction } from "../actions";
import { DeleteButton, UnlockForm } from "../forms";

const CHOICES = [["1-0", "1–0"], ["draw", "½–½"], ["0-1", "0–1"], ["", "–"]] as const;
const shown = (result: Pairing["result"]) => CHOICES.find(([key]) => key === (result ?? ""))![1];

export default async function TournamentPage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const tournament = Number.isInteger(id) ? getTournament(id) : undefined;
  if (!tournament) notFound();
  const editor = await canEdit();
  const me = await viewer();
  const pairings = pairingsOf(id);
  const table = standings(pairings);
  const played = pairings.filter((p) => p.result).length;
  const done = played === pairings.length;
  const rounds = [...new Set(pairings.map((p) => p.round))];
  const myPosition = table.findIndex((row) => row.name === me);
  return (
    <>
      <Header title={tournament.name} text={`${formatDate(Date.parse(`${tournament.date}T12:00:00Z`) / 1000)} · ${tournament.time_control} · Round robin`}>
        <span className={done ? "pill" : "pill neutral"}>{done ? "Completed" : "In progress"}</span>
      </Header>
      <div className="grid3">
        <Metric name={done ? "Champion" : "Leader"} value={played ? table[0].name : "—"} note={played ? `${table[0].points} points` : "No results yet"} />
        <Metric name="Games played" value={`${played} / ${pairings.length}`} />
        <Metric name="Your position" value={myPosition < 0 ? "—" : `#${myPosition + 1}`} note={myPosition < 0 ? `${me} is not playing` : `${table[myPosition].points} points`} />
      </div>
      <div className="widegrid">
        <Card title="Standings" note="Win 1 · Draw ½">
          <Table
            heads={["#", "Player", "W", "D", "L", "Pts"]}
            rows={table.map((row, i) => [i + 1, <Person key={row.name} name={row.name} me={me} />, row.wins, row.draws, row.losses, <span key="pts" className="good">{row.points}</span>])}
          />
        </Card>
        <Card title="Points earned" note={`Maximum ${table.length - 1}`}>
          {table.map((row) => <Bar key={row.name} name={row.name} value={row.points} max={table.length - 1} />)}
        </Card>
      </div>
      {rounds.map((round) => (
        <div key={round}>
          <Card title={`Round ${round}`} note="White vs Black">
            <Table
              heads={["Match", "Result"]}
              rows={pairings.filter((p) => p.round === round).map((p) => [
                `${p.white} vs ${p.black}`,
                editor ? (
                  <form key={p.id} action={resultAction} className="results">
                    <input type="hidden" name="pairing" value={p.id} />
                    {CHOICES.map(([key, text]) => (
                      <button key={key} className="btn quiet" name="result" value={key} aria-pressed={key !== "" && p.result === key} aria-label={key ? text : "Clear result"}>{key ? text : "Clear"}</button>
                    ))}
                  </form>
                ) : shown(p.result),
              ])}
            />
          </Card>
          <div className="spacer" />
        </div>
      ))}
      {editor ? <DeleteButton tournament={id} /> : editingEnabled() && <Card title="Enter results"><UnlockForm /></Card>}
    </>
  );
}
