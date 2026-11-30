// Opening book for the bot, built from the library's starter repertoires: in a position that one
// of the 30 openings covers, the bot plays a move from it, so games start like real ones and you
// get to practise against the lines you're learning.
import { Chess } from "chess.js";
import { STARTERS } from "../starters";
import { parsePgn, type MoveNode } from "../tree";
import { posKey } from "./engine";

let table: Map<string, Set<string>> | null = null;

function build() {
  const t = new Map<string, Set<string>>();
  const start = new Chess().fen();
  const walk = (fen: string, nodes: MoveNode[]) => {
    for (const n of nodes) {
      const k = posKey(fen);
      if (!t.has(k)) t.set(k, new Set());
      t.get(k)!.add(n.san);
      walk(n.fen, n.children);
    }
  };
  for (const s of STARTERS) walk(start, parsePgn(s.pgn).root);
  return t;
}

/** Book moves known for this position (empty when out of book). */
export function bookMoves(fen: string): string[] {
  table ??= build();
  return [...(table.get(posKey(fen)) ?? [])];
}
