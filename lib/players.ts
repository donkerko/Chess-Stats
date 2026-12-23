export const PLAYERS = [
  { name: "Trill_it", color: "#346654" },
  { name: "kinguyi", color: "#405b83" },
  { name: "RealArmin", color: "#705943" },
  { name: "habedh", color: "#55577a" },
  { name: "dinoc96", color: "#435d6b" },
  { name: "DonKerko", color: "#78545a" },
  { name: "skorpion333", color: "#555f49" },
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
