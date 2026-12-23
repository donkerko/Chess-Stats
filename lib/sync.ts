import { type ApiGame, openingName, outcome } from "./chesscom";
import { all, run, transaction } from "./db";
import { MODES, PLAYERS, STALE_MS } from "./players";

const API = "https://api.chess.com/pub/player";
const RETRY_MS = 10 * 60 * 1000;
const COOLDOWN_MS = 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

async function get<T>(url: string): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(url, {
      headers: { "User-Agent": "chess-stats-dashboard" },
      cache: "no-store",
      signal: AbortSignal.timeout(30_000),
    });
    if (response.ok) return (await response.json()) as T;
    if (response.status !== 429 || attempt === 3) throw new Error(`${response.status} from ${url}`);
    await new Promise((done) => setTimeout(done, attempt * 5000));
  }
}

type Stats = Record<string, { last?: { rating: number }; record?: { win: number; loss: number; draw: number } } | undefined>;

async function syncPlayer(username: string, log: (line: string) => void) {
  const base = `${API}/${username.toLowerCase()}`;
  const stats = await get<Stats>(`${base}/stats`);
  transaction(() => {
    run("DELETE FROM ratings WHERE username = ?", username);
    for (const mode of MODES) {
      const entry = stats[`chess_${mode}`];
      if (!entry?.last || !entry.record) continue;
      const { win, loss, draw } = entry.record;
      run("INSERT INTO ratings VALUES (?, ?, ?, ?, ?, ?)", username, mode, entry.last.rating, win, loss, draw);
    }
  });

  // Finished months never change, so only unseen and current months are fetched.
  const done = new Set(all<{ month: string }>("SELECT month FROM months WHERE username = ?", username).map((r) => r.month));
  const { archives } = await get<{ archives: string[] }>(`${base}/games/archives`);
  // Chess.com caches responses, so a month only counts as final two days after it ends.
  const openMonth = new Date(Date.now() - 2 * DAY_MS).toISOString().slice(0, 7).replace("-", "/");

  for (const url of archives) {
    const month = url.slice(-7);
    if (done.has(month)) continue;
    const { games } = await get<{ games: ApiGame[] }>(url);
    transaction(() => {
      for (const game of games) {
        if (game.rules !== "chess") continue;
        const color = game.white.username.toLowerCase() === username.toLowerCase() ? "white" : "black";
        const me = game[color];
        const them = game[color === "white" ? "black" : "white"];
        const eco = game.pgn?.match(/\[ECOUrl "([^"]+)"\]/)?.[1];
        run(
          "INSERT OR REPLACE INTO games VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
          username, game.uuid ?? game.url, game.time_class, game.rated ? 1 : 0, game.end_time,
          color, them.username, me.rating, outcome(me.result), openingName(eco ?? game.eco), game.url,
        );
      }
      if (month < openMonth) run("INSERT OR IGNORE INTO months VALUES (?, ?)", username, month);
    });
    log(`${username} ${month}: ${games.length} games`);
  }
}

interface SyncState {
  running?: Promise<void>;
  lastAttempt?: number;
  error?: string;
}

const store = globalThis as unknown as { chessSync?: SyncState };
const state = (store.chessSync ??= {});

export function lastSync(): number | null {
  const [row] = all<{ value: string }>("SELECT value FROM meta WHERE key = 'last_sync'");
  return row ? Number(row.value) : null;
}

export function syncStatus() {
  return { running: Boolean(state.running), error: state.error, lastSync: lastSync() };
}

export function sync(log: (line: string) => void = () => {}): Promise<void> {
  state.lastAttempt = Date.now();
  state.running ??= (async () => {
    try {
      for (const player of PLAYERS) await syncPlayer(player.name, log);
      run("INSERT OR REPLACE INTO meta VALUES ('last_sync', ?)", String(Date.now()));
      state.error = undefined;
    } catch (error) {
      state.error = error instanceof Error ? error.message : String(error);
      throw error;
    } finally {
      state.running = undefined;
    }
  })();
  return state.running;
}

/** Starts a background refresh when the data is out of date. */
export function syncIfStale() {
  if (state.running) return;
  if (Date.now() - (lastSync() ?? 0) < STALE_MS) return;
  if (Date.now() - (state.lastAttempt ?? 0) < RETRY_MS) return;
  sync().catch((error) => console.error("Chess.com sync failed:", error));
}

/** Resolves once any due or requested refresh has finished. Manual ones run at most once a minute. */
export async function refreshData(manual: boolean) {
  if (!manual) syncIfStale();
  else if (!state.running && Date.now() - (state.lastAttempt ?? 0) >= COOLDOWN_MS) {
    sync().catch((error) => console.error("Chess.com sync failed:", error));
  }
  // Failures are reported through syncStatus().
  await state.running?.catch(() => {});
}
