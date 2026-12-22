"use client";

import { useActionState } from "react";
import { createAction, deleteAction, unlockAction } from "./actions";

export function UnlockForm() {
  const [error, action, pending] = useActionState(unlockAction, null);
  return (
    <form action={action} className="form">
      <input type="password" name="passcode" placeholder="Club passcode" aria-label="Club passcode" required />
      <button className="btn" disabled={pending}>Unlock editing</button>
      {error && <span className="bad" role="alert">{error}</span>}
    </form>
  );
}

export function CreateForm({ players, today }: { players: string[]; today: string }) {
  const [error, action, pending] = useActionState(createAction, null);
  return (
    <form action={action} className="form">
      <input name="name" placeholder="Tournament name" aria-label="Tournament name" maxLength={80} required />
      <input type="date" name="date" aria-label="Date" defaultValue={today} required />
      <input name="time_control" placeholder="Time control, e.g. 10+5" aria-label="Time control" maxLength={40} required />
      <fieldset>
        <legend>Players (everyone plays everyone once)</legend>
        {players.map((p) => <label key={p}><input type="checkbox" name="player" value={p} /> {p}</label>)}
      </fieldset>
      <button className="btn" disabled={pending}>Create tournament</button>
      {error && <span className="bad" role="alert">{error}</span>}
    </form>
  );
}

export function DeleteButton({ tournament }: { tournament: number }) {
  return (
    <form action={deleteAction} onSubmit={(event) => { if (!confirm("Delete this tournament and all its results?")) event.preventDefault(); }}>
      <input type="hidden" name="tournament" value={tournament} />
      <button className="btn quiet">Delete tournament</button>
    </form>
  );
}
