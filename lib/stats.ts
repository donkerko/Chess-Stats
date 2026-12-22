import { all } from "./db";
import { dayOf } from "./format";
import { MODES, type Mode, PLAYERS } from "./players";

export interface Record_ {
  wins: number;
  losses: number;
  draws: number;
}

export interface Member extends Record_ {
  name: string;
  color: string;
  ratings: Record<Mode, number | null>;
}

const DAY = 86400;
export const now = () => Math.floor(Date.now() / 1000);

/** Current ratings and lifetime rated records, as reported by Chess.com. */
export function members(): Member[] {
  const rows = all<{ username: string; mode: Mode; rating: number } & Record_>("SELECT * FROM ratings");
  return PLAYERS.map((player) => {
    const member: Member = { ...player, wins: 0, losses: 0, draws: 0, ratings: { rapid: null, blitz: null, bullet: null, daily: null } };
    for (const row of rows) {
      if (row.username !== player.name) continue;
      member.ratings[row.mode] = row.rating;
      member.wins += row.wins;
      member.losses += row.losses;
      member.draws += row.draws;
    }
    return member;
  });
}

export const totalGames = (r: Record_) => r.wins + r.losses + r.draws;

export function ranked(list: Member[], mode: Mode): Member[] {
  return [...list].sort((a, b) => (b.ratings[mode] ?? -1) - (a.ratings[mode] ?? -1));
}

/** Rating now minus the rating going into the last 30 days; 0 with no games since. */
export function change30d(name: string, mode: Mode): number | null {
  const [row] = all<{ before: number | null; latest: number | null }>(
    `SELECT
       (SELECT rating FROM games WHERE username = ?1 AND mode = ?2 AND rated AND end_time < ?3 ORDER BY end_time DESC LIMIT 1) AS before,
       (SELECT rating FROM games WHERE username = ?1 AND mode = ?2 AND rated ORDER BY end_time DESC LIMIT 1) AS latest`,
    name, mode, now() - 30 * DAY,
  );
  return row.before == null || row.latest == null ? null : row.latest - row.before;
}

/** Last ratings of the most recent games, oldest first, for sparklines. */
export function recentRatings(name: string, mode: Mode, count = 30): number[] {
  return all<{ rating: number }>(
    "SELECT rating FROM games WHERE username = ? AND mode = ? AND rated ORDER BY end_time DESC LIMIT ?",
    name, mode, count,
  ).map((r) => r.rating).reverse();
}

/** Rating at the end of each of the last `count` months (null before a first game). */
export function monthlyRatings(names: string[], mode: Mode, count = 6) {
  const today = new Date();
  const months = Array.from({ length: count }, (_, i) => new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - count + 1 + i, 1)));
  const series = names.map((name) => ({
    name,
    values: months.map((month) => {
      const end = Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 1) / 1000;
      const [row] = all<{ rating: number }>(
        "SELECT rating FROM games WHERE username = ? AND mode = ? AND rated AND end_time < ? ORDER BY end_time DESC LIMIT 1",
        name, mode, end,
      );
      return row?.rating ?? null;
    }),
  }));
  return { labels: months.map((m) => m.toLocaleString("en-US", { month: "short", timeZone: "UTC" })), series };
}

/** Games per calendar day over the last 16 weeks, oldest first, ending today. */
export function dailyActivity(name?: string) {
  const WEEKS = 16;
  const end = now();
  const rows = all<{ end_time: number }>(
    `SELECT MIN(end_time) AS end_time FROM games WHERE end_time > ? ${name ? "AND username = ?" : ""} GROUP BY id`,
    ...[end - (WEEKS * 7 + 7) * DAY, ...(name ? [name] : [])],
  );
  const counts = new Map<string, number>();
  for (const row of rows) counts.set(dayOf(row.end_time), (counts.get(dayOf(row.end_time)) ?? 0) + 1);
  // Start on a Monday so that each heatmap row is one weekday.
  const weekday = (new Date(`${dayOf(end)}T00:00:00Z`).getUTCDay() + 6) % 7;
  const last = Date.parse(`${dayOf(end)}T00:00:00Z`);
  const length = (WEEKS - 1) * 7 + weekday + 1;
  return Array.from({ length }, (_, i) => {
    const day = new Date(last - (length - 1 - i) * DAY * 1000).toISOString().slice(0, 10);
    return { day, games: counts.get(day) ?? 0 };
  });
}

export interface Game {
  username: string;
  id: string;
  mode: Mode;
  end_time: number;
  color: "white" | "black";
  opponent: string;
  rating: number;
  result: "Win" | "Loss" | "Draw";
  url: string;
  change: number | null;
}

export interface GameFilter {
  player?: string;
  result?: string;
  mode?: string;
  clubOnly?: boolean;
}

function where(filter: GameFilter) {
  const clauses: string[] = [];
  const params: string[] = [];
  if (filter.player) {
    clauses.push("username = ?");
    params.push(filter.player);
  }
  if (filter.result) {
    clauses.push("result = ?");
    params.push(filter.result);
  }
  if (filter.mode) {
    clauses.push("mode = ?");
    params.push(filter.mode);
  }
  if (filter.clubOnly) {
    clauses.push(`opponent IN (${PLAYERS.map(() => "?").join(",")})`);
    params.push(...PLAYERS.map((p) => p.name));
  }
  return { sql: clauses.length ? `WHERE ${clauses.join(" AND ")}` : "", params };
}

/** Newest games first. A game between two members is listed once unless filtered to a player. */
export function matches(filter: GameFilter, limit: number, offset: number) {
  const { sql, params } = where(filter);
  // Without a player or result filter both members' rows match, so keep one per game.
  const group = filter.player || filter.result ? "username, id" : "id";
  const rows = all<Omit<Game, "change">>(
    `SELECT * FROM games ${sql} GROUP BY ${group} ORDER BY end_time DESC LIMIT ? OFFSET ?`,
    ...params, limit, offset,
  );
  const games: Game[] = rows.map((game) => {
    const [previous] = all<{ rating: number }>(
      "SELECT rating FROM games WHERE username = ? AND mode = ? AND rated AND end_time < ? ORDER BY end_time DESC LIMIT 1",
      game.username, game.mode, game.end_time,
    );
    return { ...game, change: previous ? game.rating - previous.rating : null };
  });
  const summary = all<{ mode: Mode; result: Game["result"]; games: number }>(
    `SELECT mode, result, COUNT(*) AS games FROM (SELECT * FROM games ${sql} GROUP BY ${group}) GROUP BY mode, result`,
    ...params,
  );
  return { games, summary };
}

export function headToHead(a: string, b: string): Record_ {
  const rows = all<{ result: Game["result"]; games: number }>(
    "SELECT result, COUNT(*) AS games FROM games WHERE username = ? AND opponent = ? GROUP BY result",
    a, b,
  );
  const count = (result: Game["result"]) => rows.find((r) => r.result === result)?.games ?? 0;
  return { wins: count("Win"), losses: count("Loss"), draws: count("Draw") };
}

export function openings(name: string, limit = 6) {
  return all<{ opening: string; color: string; games: number; wins: number }>(
    `SELECT opening, color, COUNT(*) AS games, SUM(result = 'Win') AS wins FROM games
     WHERE username = ? AND opening IS NOT NULL GROUP BY opening, color ORDER BY games DESC LIMIT ?`,
    name, limit,
  );
}

export function recentCounts(sinceDays: number) {
  return all<{ username: string; games: number }>(
    "SELECT username, COUNT(*) AS games FROM games WHERE end_time > ? GROUP BY username",
    now() - sinceDays * DAY,
  );
}

export function isMode(value: string | undefined): value is Mode {
  return MODES.includes(value as Mode);
}
