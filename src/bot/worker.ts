// Runs the engine off the main thread so the board stays smooth while the bot thinks.
import { analyze, chooseMove, type Analysis, type Level } from "./engine";
import { bookMoves } from "./book";

export type BotRequest = { kind: "move"; id: number; fen: string; level: Level } | { kind: "analyze"; id: number; fen: string; timeMs?: number };
export type BotReply = { kind: "move"; id: number; fen: string; san: string | null } | { kind: "analyze"; id: number; fen: string; analysis: Analysis };

self.onmessage = (e: MessageEvent<BotRequest>) => {
  const r = e.data;
  const post = (m: BotReply) => (self as unknown as Worker).postMessage(m);
  if (r.kind === "analyze") post({ kind: "analyze", id: r.id, fen: r.fen, analysis: analyze(r.fen, r.timeMs) });
  else post({ kind: "move", id: r.id, fen: r.fen, san: chooseMove(r.fen, r.level, { book: bookMoves })?.san ?? null });
};
