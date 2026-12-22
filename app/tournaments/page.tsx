import Link from "next/link";
import { Card, Header } from "@/components/ui";
import { canEdit, editingEnabled } from "@/lib/auth";
import { dayOf, formatDate } from "@/lib/format";
import { PLAYERS } from "@/lib/players";
import { now } from "@/lib/stats";
import { listTournaments, pairingsOf, standings } from "@/lib/tournaments";
import { CreateForm, UnlockForm } from "./forms";

export default async function Tournaments() {
  const editor = await canEdit();
  const list = listTournaments();
  return (
    <>
      <Header title="Tournaments" text="Over-the-board tournaments and club standings." />
      <Card title="All tournaments">
        {!list.length && <p>No tournaments yet. Create one the next time you meet.</p>}
        {list.map((t) => {
          const pairings = pairingsOf(t.id);
          const played = pairings.filter((p) => p.result).length;
          const done = played === pairings.length;
          return (
            <Link className="tourney" key={t.id} href={`/tournaments/${t.id}`}>
              <div className="trophy">♛</div>
              <div style={{ flex: 1 }}>
                <div className="small">{formatDate(Date.parse(`${t.date}T12:00:00Z`) / 1000)} · {t.time_control}</div>
                <div className="bigtext">{t.name}</div>
                <div className="small">{done ? `Winner: ${standings(pairings)[0].name}` : `${played} of ${pairings.length} games played`}</div>
              </div>
              <span className={done ? "pill" : "pill neutral"}>{done ? "Completed" : "In progress"}</span>
            </Link>
          );
        })}
      </Card>
      <div className="spacer" />
      <Card title="New tournament">
        {editor ? <CreateForm players={PLAYERS.map((p) => p.name)} today={dayOf(now())} />
          : editingEnabled() ? <UnlockForm />
          : <p>Editing is off. Set TOURNAMENT_PASSCODE on the server to turn it on.</p>}
      </Card>
    </>
  );
}
