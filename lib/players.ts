/** `color` is for avatars, `line` tells players apart in the overview graph. */
export const PLAYERS = [
  { name: "Trill_it", color: "#346654", line: "#3b6fe0" },
  { name: "kinguyi", color: "#405b83", line: "#0e9467" },
  { name: "RealArmin", color: "#705943", line: "#d98a0b" },
  { name: "habedh", color: "#55577a", line: "#8b5cd6" },
  { name: "dinoc96", color: "#435d6b", line: "#d9485f" },
  { name: "DonKerko", color: "#78545a", line: "#0891b2" },
  { name: "skorpion333", color: "#555f49", line: "#7a5537" },
];

export const DEFAULT_VIEWER = "kinguyi";

export const MODES = ["rapid", "blitz", "bullet", "daily"] as const;
export type Mode = (typeof MODES)[number];

/** Time zone used for dates, the activity calendar and weekdays. */
export const TIME_ZONE = process.env.TIME_ZONE || "Europe/Vienna";

export function findPlayer(name: string | undefined) {
  return PLAYERS.find((p) => p.name.toLowerCase() === name?.toLowerCase());
}

/** Data older than this is refreshed when someone opens the app. */
export const STALE_MS = 15 * 60 * 1000;
