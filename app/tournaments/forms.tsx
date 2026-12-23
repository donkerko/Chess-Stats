"use client";

import { useActionState } from "react";
import { useI18n } from "@/components/i18n-provider";
import { createAction, deleteAction, unlockAction } from "./actions";

export function UnlockForm() {
  const { t } = useI18n();
  const [error, action, pending] = useActionState(unlockAction, null);
  return (
    <form action={action} className="form">
      <input type="password" name="passcode" placeholder={t.tournaments.passcode} aria-label={t.tournaments.passcode} required />
      <button className="btn" disabled={pending}>{t.tournaments.unlock}</button>
      {error && <span className="bad" role="alert">{t.errors[error]}</span>}
    </form>
  );
}

export function CreateForm({ players, today }: { players: string[]; today: string }) {
  const { t } = useI18n();
  const [error, action, pending] = useActionState(createAction, null);
  return (
    <form action={action} className="form">
      <input name="name" placeholder={t.tournaments.name} aria-label={t.tournaments.name} maxLength={80} required />
      <input type="date" name="date" aria-label={t.tournaments.date} defaultValue={today} required />
      <input name="time_control" placeholder={t.tournaments.timeControl} aria-label={t.tournaments.timeControlLabel} maxLength={40} required />
      <fieldset>
        <legend>{t.tournaments.playersLegend}</legend>
        {players.map((p) => <label key={p}><input type="checkbox" name="player" value={p} /> {p}</label>)}
      </fieldset>
      <button className="btn" disabled={pending}>{t.tournaments.submit}</button>
      {error && <span className="bad" role="alert">{t.errors[error]}</span>}
    </form>
  );
}

export function DeleteButton({ tournament }: { tournament: number }) {
  const { t } = useI18n();
  return (
    <form action={deleteAction} onSubmit={(event) => { if (!confirm(t.tournaments.confirmDelete)) event.preventDefault(); }}>
      <input type="hidden" name="tournament" value={tournament} />
      <button className="btn quiet">{t.tournaments.delete}</button>
    </form>
  );
}
