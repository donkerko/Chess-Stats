import { all, run, transaction } from "./db";

export interface Tournament {
  id: number;
  name: string;
  date: string;
  time_control: string;
}

export interface Pairing {
  id: number;
  tournament_id: number;
  round: number;
  white: string;
  black: string;
  result: "1-0" | "0-1" | "draw" | null;
}

/** Single round robin (circle method). With an odd count, one player rests each round. */
export function roundRobin(players: string[]) {
  const seats: (string | null)[] = players.length % 2 ? [...players, null] : [...players];
  const games: { round: number; white: string; black: string }[] = [];
  for (let round = 0; round < seats.length - 1; round++) {
    for (let i = 0; i < seats.length / 2; i++) {
      const a = seats[i];
      const b = seats[seats.length - 1 - i];
      if (!a || !b) continue;
      // Alternate colors for the fixed seat; board position balances the rest.
      const swap = i === 0 ? round % 2 === 1 : i % 2 === 1;
      games.push({ round: round + 1, white: swap ? b : a, black: swap ? a : b });
    }
    seats.splice(1, 0, seats.pop()!);
  }
  return games;
}

export function standings(pairings: Pick<Pairing, "white" | "black" | "result">[]) {
  const table = new Map<string, { name: string; wins: number; draws: number; losses: number; points: number }>();
  const row = (name: string) => {
    if (!table.has(name)) table.set(name, { name, wins: 0, draws: 0, losses: 0, points: 0 });
    return table.get(name)!;
  };
  for (const { white, black, result } of pairings) {
    const w = row(white);
    const b = row(black);
    if (result === "draw") {
      for (const player of [w, b]) {
        player.draws++;
        player.points += 0.5;
      }
    } else if (result) {
      const [winner, loser] = result === "1-0" ? [w, b] : [b, w];
      winner.wins++;
      winner.points++;
      loser.losses++;
    }
  }
  const sorted = [...table.values()].sort((a, b) => b.points - a.points || b.wins - a.wins || a.name.localeCompare(b.name));
  // Players level on points and wins share a rank.
  return sorted.map((row) => ({ ...row, rank: 1 + sorted.findIndex((other) => other.points === row.points && other.wins === row.wins) }));
}

/** Everyone on first place, joined for display. */
export const leaders = (table: ReturnType<typeof standings>) => table.filter((row) => row.rank === 1).map((row) => row.name);

export const listTournaments = () => all<Tournament>("SELECT * FROM tournaments ORDER BY date DESC, id DESC");
export const getTournament = (id: number) => all<Tournament>("SELECT * FROM tournaments WHERE id = ?", id)[0];
export const pairingsOf = (id: number) => all<Pairing>("SELECT * FROM pairings WHERE tournament_id = ? ORDER BY round, id", id);

export function createTournament(name: string, date: string, timeControl: string, players: string[]) {
  return transaction(() => {
    const id = Number(run("INSERT INTO tournaments (name, date, time_control) VALUES (?, ?, ?)", name, date, timeControl).lastInsertRowid);
    for (const game of roundRobin(players)) {
      run("INSERT INTO pairings (tournament_id, round, white, black) VALUES (?, ?, ?, ?)", id, game.round, game.white, game.black);
    }
    return id;
  });
}
