import { cookies } from "next/headers";
import { DEFAULT_VIEWER, findPlayer, type Mode, PLAYERS } from "./players";
import { isMode } from "./stats";

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export async function readParams(searchParams: SearchParams) {
  const raw = await searchParams;
  return Object.fromEntries(Object.entries(raw).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])) as Record<string, string | undefined>;
}

export const modeFrom = (value: string | undefined): Mode => (isMode(value) ? value : "rapid");

/** The member picked in "View as". */
export async function viewer() {
  const name = (await cookies()).get("viewer")?.value;
  return (findPlayer(name) ?? findPlayer(DEFAULT_VIEWER))!.name;
}

/** The players picked for the overview graph, or the fallback if none were picked. */
export async function chartPlayers(fallback: string[]) {
  const saved = (await cookies()).get("chart")?.value.split(".") ?? [];
  const picked = PLAYERS.map((p) => p.name).filter((name) => saved.includes(name));
  return picked.length ? picked : fallback;
}
