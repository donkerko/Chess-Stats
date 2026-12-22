/** Pure conversion of Chess.com public API payloads. */

export interface ApiSide {
  username: string;
  rating: number;
  result: string;
}

export interface ApiGame {
  url: string;
  uuid?: string;
  rules: string;
  rated: boolean;
  time_class: string;
  end_time: number;
  eco?: string;
  pgn?: string;
  white: ApiSide;
  black: ApiSide;
}

const DRAWS = new Set(["agreed", "repetition", "stalemate", "insufficient", "50move", "timevsinsufficient"]);

export function outcome(code: string): "Win" | "Loss" | "Draw" {
  if (code === "win") return "Win";
  return DRAWS.has(code) ? "Draw" : "Loss";
}

/** "…/openings/Italian-Game-Two-Knights-4.d3" -> "Italian Game" */
export function openingName(url: string | undefined): string | null {
  const slug = url?.split("/openings/")[1];
  if (!slug) return null;
  const words: string[] = [];
  for (const word of slug.split("-")) {
    if (/^\d/.test(word)) break;
    words.push(word);
    if (/^(Opening|Defense|Game|Gambit|System|Attack)$/.test(word)) return words.join(" ");
  }
  return words.slice(0, 3).join(" ") || null;
}
