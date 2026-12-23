import Link from "next/link";
import { Card, Header } from "@/components/ui";
import { canEdit, editingEnabled } from "@/lib/auth";
import { dayOf, noonOf } from "@/lib/format";
import { i18n } from "@/lib/locale";
import { PLAYERS } from "@/lib/players";
import { now } from "@/lib/stats";
import { listTournaments, pairingsOf, standings, leaders } from "@/lib/tournaments";
import { CreateForm, UnlockForm } from "./forms";

export default async function Tournaments() {
  const { t, formatDate } = await i18n();
  const editor = await canEdit();
  const list = listTournaments();
  return (
    <>
      <Header title={t.nav.tournaments} text={t.tournaments.text} />
      <Card title={t.tournaments.all}>
        {!list.length && <p>{t.tournaments.none}</p>}
        {list.map((tournament) => {
          const pairings = pairingsOf(tournament.id);
          const played = pairings.filter((p) => p.result).length;
          const done = played === pairings.length;
          return (
            <Link className="tourney" key={tournament.id} href={`/tournaments/${tournament.id}`}>
              <div className="trophy">♛</div>
              <div style={{ flex: 1 }}>
                <div className="small">{formatDate(noonOf(tournament.date))} · {tournament.time_control}</div>
                <div className="bigtext">{tournament.name}</div>
                <div className="small">{done ? t.tournaments.winner(leaders(standings(pairings))) : t.tournaments.progress(played, pairings.length)}</div>
              </div>
              <span className={done ? "pill" : "pill neutral"}>{done ? t.tournaments.completed : t.tournaments.running}</span>
            </Link>
          );
        })}
      </Card>
      <div className="spacer" />
      <Card title={t.tournaments.create}>
        {editor ? <CreateForm players={PLAYERS.map((p) => p.name)} today={dayOf(now())} />
          : editingEnabled() ? <UnlockForm />
          : <p>{t.tournaments.off}</p>}
      </Card>
    </>
  );
}
