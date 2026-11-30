// Runs the engine off the main thread so the board stays smooth while the bot thinks.
import { chooseMove, type Level } from "./engine";
import { bookMoves } from "./book";

export interface BotRequest { id: number; fen: string; level: Level }
export interface BotReply { id: number; fen: string; san: string | null }

self.onmessage = (e: MessageEvent<BotRequest>) => {
  const { id, fen, level } = e.data;
  const m = chooseMove(fen, level, { book: bookMoves });
  (self as unknown as Worker).postMessage({ id, fen, san: m?.san ?? null } satisfies BotReply);
};
