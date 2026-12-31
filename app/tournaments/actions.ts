"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canEdit, unlock } from "@/lib/auth";
import { run } from "@/lib/db";
import type { ErrorKey } from "@/lib/i18n";
import { findPlayer } from "@/lib/players";
import { createTournament } from "@/lib/tournaments";

// Server Functions can be called directly, so each one checks access itself.
async function requireEditor() {
  if (!(await canEdit())) throw new Error("Not allowed");
}

export async function unlockAction(_: ErrorKey | null, form: FormData) {
  const error = await unlock(String(form.get("passcode") ?? ""));
  if (!error) revalidatePath("/tournaments", "layout");
  return error;
}

export async function createAction(_: ErrorKey | null, form: FormData): Promise<ErrorKey> {
  await requireEditor();
  const name = String(form.get("name") ?? "").trim().slice(0, 80);
  const date = String(form.get("date") ?? "");
  const timeControl = String(form.get("time_control") ?? "").trim().slice(0, 40);
  const players = [...new Set(form.getAll("player").map((p) => findPlayer(String(p))?.name))].filter((p) => p !== undefined);
  if (!name || !timeControl || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return "fields";
  if (players.length < 2) return "players";
  redirect(`/tournaments/${createTournament(name, date, timeControl, players)}`);
}

export async function resultAction(form: FormData) {
  await requireEditor();
  const result = String(form.get("result") ?? "");
  if (!["1-0", "0-1", "draw", ""].includes(result)) throw new Error("Invalid result");
  run("UPDATE pairings SET result = ? WHERE id = ?", result || null, Number(form.get("pairing")));
  revalidatePath("/tournaments", "layout");
}

export async function deleteAction(form: FormData) {
  await requireEditor();
  run("DELETE FROM tournaments WHERE id = ?", Number(form.get("tournament")));
  redirect("/tournaments");
}
