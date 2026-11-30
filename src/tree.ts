// Repertoire move tree: parse PGN (with nested variations), list lines, export PGN.
import { Chess } from "chess.js";
import pgnParser from "@mliebelt/pgn-parser";

export type Side = "w" | "b";

export interface MoveNode {
  san: string;
  from: string;
  to: string;
  fen: string; // position AFTER this move
  comment?: string;
  children: MoveNode[];
}

export interface Repertoire {
  id: string;
  name: string;
  side: Side;
  root: MoveNode[]; // first moves from the start position
  createdAt: number;
  builtin?: boolean;
  arenaRating?: number;
  gaps?: Record<string, { fen: string; path: string[]; san: string; games: number }>;
  coverage?: { score: number; rating: number; at: number; positions: number; gaps: { path: string[]; san: string; reach: number; games: number }[] };
}

export interface Line {
  id: string; // space-joined SAN path, unique within a repertoire
  nodes: MoveNode[];
  userMoves: number;
}

export const START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

/** Add (or follow) a move under `siblings`. Returns the node, or null if illegal. */
export function addMove(siblings: MoveNode[], chess: Chess, san: string, comment?: string): MoveNode | null {
  let mv;
  try {
    mv = chess.move(san);
  } catch {
    return null;
  }
  let node = siblings.find((n) => n.san === mv.san);
  if (!node) {
    node = { san: mv.san, from: mv.from, to: mv.to, fen: chess.fen(), children: [] };
    siblings.push(node);
  }
  if (comment && comment.trim()) {
    const c = comment.trim();
    node.comment = node.comment && !node.comment.includes(c) ? `${node.comment} ${c}` : c;
  }
  return node;
}

type PgnMove = {
  notation: { notation: string };
  commentAfter?: string;
  variations: PgnMove[][];
};

function walk(moves: PgnMove[], siblings: MoveNode[], fen: string, warnings: string[]) {
  let curSiblings = siblings;
  let curFen = fen;
  for (const m of moves) {
    const chess = new Chess(curFen);
    const node = addMove(curSiblings, chess, m.notation.notation, cleanComment(m.commentAfter));
    // Variations are alternatives to `m`, played from the position before it (added after the main move so it stays first).
    for (const v of m.variations || []) walk(v, curSiblings, curFen, warnings);
    if (!node) {
      warnings.push(`Illegal move "${m.notation.notation}" skipped (and the rest of that line).`);
      return;
    }
    curFen = node.fen;
    curSiblings = node.children;
  }
}

/** Parse one or more PGN games into a move tree, merging all games. */
export function parsePgn(text: string, into: MoveNode[] = []): { root: MoveNode[]; games: number; warnings: string[] } {
  const warnings: string[] = [];
  const cleaned = text.replace(/\r\n?/g, "\n").trim();
  if (!cleaned) return { root: into, games: 0, warnings: ["Empty PGN."] };
  let games: { tags?: Record<string, unknown>; moves: PgnMove[] }[];
  try {
    games = pgnParser.parse(cleaned, { startRule: "games" }) as never;
  } catch (e) {
    throw new Error(`Could not parse PGN: ${(e as Error).message.split("\n")[0]}`);
  }
  let used = 0;
  for (const g of games) {
    const fenTag = g.tags?.FEN as string | undefined;
    if (fenTag && fenTag.split(" ")[0] !== START_FEN.split(" ")[0]) {
      warnings.push(`Skipped "${g.tags?.Event ?? "a game"}": it starts from a custom position.`);
      continue;
    }
    if (!g.moves?.length) continue;
    walk(g.moves, into, START_FEN, warnings);
    used++;
  }
  return { root: into, games: used, warnings };
}

/** All root-to-leaf lines, trimmed so they end on the user's move. */
export function listLines(rep: Repertoire): Line[] {
  const out: Line[] = [];
  const seen = new Set<string>();
  const rec = (nodes: MoveNode[], path: MoveNode[]) => {
    for (const n of nodes) {
      const p = [...path, n];
      if (n.children.length) rec(n.children, p);
      else {
        // trim trailing opponent moves: nothing for the user to answer
        let end = p.length;
        while (end > 0 && sideOfPly(end - 1) !== rep.side) end--;
        const nodesTrim = p.slice(0, end);
        const userMoves = nodesTrim.filter((_, i) => sideOfPly(i) === rep.side).length;
        if (!userMoves) continue;
        const id = nodesTrim.map((x) => x.san).join(" ");
        if (seen.has(id)) continue;
        seen.add(id);
        out.push({ id, nodes: nodesTrim, userMoves });
      }
    }
  };
  rec(rep.root, []);
  return out;
}

export function sideOfPly(ply: number): Side {
  return ply % 2 === 0 ? "w" : "b";
}

export function countNodes(nodes: MoveNode[]): number {
  return nodes.reduce((s, n) => s + 1 + countNodes(n.children), 0);
}

/** Follow a SAN path; returns the children list at the end (the next-move options). */
export function childrenAt(rep: Repertoire, path: string[]): MoveNode[] | null {
  let nodes = rep.root;
  for (const san of path) {
    const n = nodes.find((x) => x.san === san);
    if (!n) return null;
    nodes = n.children;
  }
  return nodes;
}

export function nodeAt(rep: Repertoire, path: string[]): MoveNode | null {
  if (!path.length) return null;
  const parent = childrenAt(rep, path.slice(0, -1));
  return parent?.find((x) => x.san === path[path.length - 1]) ?? null;
}

function esc(c: string) {
  return c.replace(/[{}]/g, "");
}

/** Export the tree as a single PGN with variations. */
export function toPgn(rep: Repertoire): string {
  const moveText = (siblings: MoveNode[], ply: number, forceNum: boolean): string => {
    if (!siblings.length) return "";
    const [main, ...alts] = siblings;
    const num = (p: number, force: boolean) =>
      p % 2 === 0 ? `${p / 2 + 1}. ` : force ? `${Math.floor(p / 2) + 1}... ` : "";
    let s = num(ply, forceNum) + main.san + (main.comment ? ` {${esc(main.comment)}}` : "");
    for (const a of alts) {
      s += ` (${num(ply, true)}${a.san}${a.comment ? ` {${esc(a.comment)}}` : ""}`;
      const rest = moveText(a.children, ply + 1, !!a.comment);
      s += (rest ? " " + rest : "") + ")";
    }
    const rest = moveText(main.children, ply + 1, alts.length > 0 || !!main.comment);
    return s + (rest ? " " + rest : "");
  };
  const tags = `[Event "${rep.name.replace(/"/g, "'")}"]\n[Site "LineDrill"]\n[Result "*"]\n\n`;
  return tags + moveText(rep.root, 0, false) + " *\n";
}

/**
 * Line ids are SAN paths, so extending or trimming a line changes its id.
 * Carry review state from orphaned ids to the lines that replaced them.
 * `fresh(state)` lets the caller mark carried-over state for prompt review.
 * Returns true if anything changed.
 */
export function reconcileProgress<T>(prog: Record<string, T>, lineIds: string[], fresh: (s: T) => T): boolean {
  const current = new Set(lineIds);
  let changed = false;
  for (const old of Object.keys(prog)) {
    if (current.has(old)) continue;
    const longer = lineIds.filter((id) => id.startsWith(old + " "));
    const shorter = lineIds.filter((id) => old.startsWith(id + " "));
    const targets = (longer.length ? longer : shorter).filter((id) => !(id in prog));
    if (!longer.length && !shorter.length) continue; // pruned: keep, it comes back if re-added
    for (const id of targets) prog[id] = fresh(prog[old]);
    delete prog[old];
    changed = true;
  }
  return changed;
}

/** Strip Lichess study markup like [%cal Gc2c4] [%csl Re5] [%eval 0.3] [%clk 0:01:00] from comments. */
export function cleanComment(c: string | undefined): string | undefined {
  if (!c) return undefined;
  const s = c.replace(/\[%[^\]]*\]/g, "").replace(/\s+/g, " ").trim();
  return s || undefined;
}

export interface PuzzleSpec {
  line: Line;
  fromPly: number; // index of the first user move to find
  userMoves: number; // how many user moves the puzzle asks for
}

/**
 * Pick a puzzle from a line: a position mid-line where it's the user's move.
 * Skips the opening move(s) so the position isn't trivial; asks for up to `maxMoves` user moves.
 */
export function pickPuzzle(line: Line, side: Side, rng: () => number = Math.random, maxMoves = 3): PuzzleSpec {
  const userPlies = line.nodes.map((_, i) => i).filter((i) => sideOfPly(i) === side);
  const deep = userPlies.filter((i) => i >= 2);
  const pool = deep.length ? deep : userPlies;
  const fromPly = pool[Math.floor(rng() * pool.length)];
  const remaining = userPlies.filter((i) => i >= fromPly).length;
  return { line, fromPly, userMoves: Math.min(maxMoves, remaining) };
}
