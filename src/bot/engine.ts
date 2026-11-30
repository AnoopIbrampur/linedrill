// A small chess engine for the practice bot: material + piece-square tables, alpha-beta with
// iterative deepening, MVV-LVA move ordering and a capped quiescence search. chess.js does the
// move generation. Pure module (no DOM, no localStorage) so it runs in a Web Worker and in tests.
import { Chess } from "chess.js";

const VAL: Record<string, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };

// Piece-square tables from White's point of view, rank 8 first (index 0 = a8).
// Based on the well-known "simplified evaluation function" tables.
// prettier-ignore
const PST: Record<string, number[]> = {
  p: [
     0,  0,  0,  0,  0,  0,  0,  0,
    50, 50, 50, 50, 50, 50, 50, 50,
    10, 10, 20, 30, 30, 20, 10, 10,
     5,  5, 10, 25, 25, 10,  5,  5,
     0,  0,  0, 20, 20,  0,  0,  0,
     5, -5,-10,  0,  0,-10, -5,  5,
     5, 10, 10,-20,-20, 10, 10,  5,
     0,  0,  0,  0,  0,  0,  0,  0],
  n: [
   -50,-40,-30,-30,-30,-30,-40,-50,
   -40,-20,  0,  0,  0,  0,-20,-40,
   -30,  0, 10, 15, 15, 10,  0,-30,
   -30,  5, 15, 20, 20, 15,  5,-30,
   -30,  0, 15, 20, 20, 15,  0,-30,
   -30,  5, 10, 15, 15, 10,  5,-30,
   -40,-20,  0,  5,  5,  0,-20,-40,
   -50,-40,-30,-30,-30,-30,-40,-50],
  b: [
   -20,-10,-10,-10,-10,-10,-10,-20,
   -10,  0,  0,  0,  0,  0,  0,-10,
   -10,  0,  5, 10, 10,  5,  0,-10,
   -10,  5,  5, 10, 10,  5,  5,-10,
   -10,  0, 10, 10, 10, 10,  0,-10,
   -10, 10, 10, 10, 10, 10, 10,-10,
   -10,  5,  0,  0,  0,  0,  5,-10,
   -20,-10,-10,-10,-10,-10,-10,-20],
  r: [
     0,  0,  0,  0,  0,  0,  0,  0,
     5, 10, 10, 10, 10, 10, 10,  5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
     0,  0,  0,  5,  5,  0,  0,  0],
  q: [
   -20,-10,-10, -5, -5,-10,-10,-20,
   -10,  0,  0,  0,  0,  0,  0,-10,
   -10,  0,  5,  5,  5,  5,  0,-10,
    -5,  0,  5,  5,  5,  5,  0, -5,
     0,  0,  5,  5,  5,  5,  0, -5,
   -10,  5,  5,  5,  5,  5,  0,-10,
   -10,  0,  5,  0,  0,  0,  0,-10,
   -20,-10,-10, -5, -5,-10,-10,-20],
  k: [
   -30,-40,-40,-50,-50,-40,-40,-30,
   -30,-40,-40,-50,-50,-40,-40,-30,
   -30,-40,-40,-50,-50,-40,-40,-30,
   -30,-40,-40,-50,-50,-40,-40,-30,
   -20,-30,-30,-40,-40,-30,-30,-20,
   -10,-20,-20,-20,-20,-20,-20,-10,
    20, 20,  0,  0,  0,  0, 20, 20,
    20, 30, 10,  0,  0, 10, 30, 20],
  kEnd: [
   -50,-40,-30,-20,-20,-30,-40,-50,
   -30,-20,-10,  0,  0,-10,-20,-30,
   -30,-10, 20, 30, 30, 20,-10,-30,
   -30,-10, 30, 40, 40, 30,-10,-30,
   -30,-10, 30, 40, 40, 30,-10,-30,
   -30,-10, 20, 30, 30, 20,-10,-30,
   -30,-30,  0,  0,  0,  0,-30,-30,
   -50,-30,-30,-30,-30,-30,-30,-50],
};

export const MATE = 100000;

// Speed: chess.js's public Move objects compute SAN plus two FENs each, which is ~100x too slow
// for a search. The hot path uses chess.js's internal 0x88 API instead (_moves/_makeMove/
// _undoMove/_board). These are private but stable in 1.x; engine.test.ts fails loudly if they change.
/* eslint-disable @typescript-eslint/no-explicit-any */
interface IMove { from: number; to: number; piece: string; captured?: string; promotion?: string; color: string; flags: number }
type Sq = { type: string; color: string } | undefined;
const I = (c: Chess) => c as any;
const genMoves = (c: Chess, capturesOnly = false): IMove[] => {
  const ms: IMove[] = I(c)._moves({ legal: true });
  return capturesOnly ? ms.filter((m) => m.captured || m.promotion) : ms;
};
const make = (c: Chess, m: IMove) => I(c)._makeMove(m);
const unmake = (c: Chess) => I(c)._undoMove();
const inCheck = (c: Chess): boolean => I(c)._isKingAttacked(I(c)._turn);

/** Static evaluation in centipawns from the side to move's point of view. */
export function evaluate(chess: Chess): number {
  const board: Sq[] = I(chess)._board;
  let nonPawn = 0;
  for (let sq = 0; sq < 120; sq++) {
    if (sq & 0x88) { sq += 7; continue; }
    const p = board[sq];
    if (p && p.type !== "p" && p.type !== "k") nonPawn += VAL[p.type];
  }
  const endgame = nonPawn <= 2600; // roughly: queens off, or very little left
  let score = 0;
  for (let sq = 0; sq < 120; sq++) {
    if (sq & 0x88) { sq += 7; continue; }
    const p = board[sq];
    if (!p) continue;
    const r = sq >> 4, f = sq & 7; // 0x88: rank 8 is r = 0, same layout as the tables
    const table = p.type === "k" && endgame ? PST.kEnd : PST[p.type];
    const v = VAL[p.type] + table[p.color === "w" ? r * 8 + f : (7 - r) * 8 + f]; // Black mirrors vertically
    score += p.color === "w" ? v : -v;
  }
  return chess.turn() === "w" ? score : -score;
}

/** Captures first (most valuable victim, cheapest attacker), then promotions, then the rest. */
function ordered<M extends { captured?: string; promotion?: string; piece: string }>(moves: M[]): M[] {
  const key = (m: M) => (m.captured ? 10 * VAL[m.captured] - VAL[m.piece] + 10000 : 0) + (m.promotion ? 8000 : 0);
  return moves.sort((a, b) => key(b) - key(a));
}

interface TTEntry { depth: number; score: number; flag: 0 | 1 | 2; from: number; to: number } // 0 exact, 1 lower, 2 upper
interface Search {
  nodes: number;
  deadline: number;
  stopped: boolean;
  qDepth: number;
  tt: Map<bigint, TTEntry>;
  killers: [number, number][]; // per ply: two quiet moves that caused cutoffs, as from*128+to
}
const mkey = (m: IMove) => m.from * 128 + m.to;

function quiesce(chess: Chess, alpha: number, beta: number, s: Search, depth: number): number {
  s.nodes++;
  const stand = evaluate(chess);
  if (depth >= s.qDepth) return stand;
  if (stand >= beta) return beta;
  if (stand > alpha) alpha = stand;
  for (const m of ordered(genMoves(chess, true))) {
    make(chess, m);
    const v = -quiesce(chess, -beta, -alpha, s, depth + 1);
    unmake(chess);
    if (v >= beta) return beta;
    if (v > alpha) alpha = v;
  }
  return alpha;
}

function negamax(chess: Chess, depth: number, alpha: number, beta: number, ply: number, s: Search, quiet: boolean): number {
  if ((++s.nodes & 255) === 0 && Date.now() > s.deadline) s.stopped = true;
  if (s.stopped) return 0;
  const hash: bigint = I(chess)._hash;
  const hit = s.tt.get(hash);
  if (hit && hit.depth >= depth && ply > 0) {
    if (hit.flag === 0) return hit.score;
    if (hit.flag === 1 && hit.score >= beta) return hit.score;
    if (hit.flag === 2 && hit.score <= alpha) return hit.score;
  }
  const moves = genMoves(chess);
  if (!moves.length) return inCheck(chess) ? -MATE + ply : 0; // mated (prefer faster mates) or stalemate
  if (depth <= 0) return quiet ? quiesce(chess, alpha, beta, s, 0) : evaluate(chess);
  // Order: hash move, captures (MVV-LVA), killer moves, the rest.
  const k = s.killers[ply] ?? [-1, -1];
  const hk = hit ? hit.from * 128 + hit.to : -1;
  const key = (m: IMove) => {
    const id = mkey(m);
    if (id === hk) return 1e6;
    if (m.captured) return 10 * VAL[m.captured] - VAL[m.piece] + 10000;
    if (m.promotion) return 8000;
    return id === k[0] ? 5000 : id === k[1] ? 4000 : 0;
  };
  moves.sort((a, b) => key(b) - key(a));
  const a0 = alpha;
  let best = -MATE - 1;
  let bestM = moves[0];
  for (const m of moves) {
    make(chess, m);
    const v = -negamax(chess, depth - 1, -beta, -alpha, ply + 1, s, quiet);
    unmake(chess);
    if (s.stopped) return 0;
    if (v > best) { best = v; bestM = m; }
    if (v > alpha) alpha = v;
    if (alpha >= beta) {
      if (!m.captured) s.killers[ply] = [mkey(m), k[0]];
      break;
    }
  }
  s.tt.set(hash, { depth, score: best, flag: best <= a0 ? 2 : best >= beta ? 1 : 0, from: bestM.from, to: bestM.to });
  return best;
}

export interface Scored {
  san: string;
  score: number;
}

/** Score every root move with iterative deepening. Returns the deepest completed iteration. */
export function scoreMoves(fen: string, opts: { maxDepth: number; timeMs: number; quiescence: boolean; qDepth?: number; margin?: number; minDepth?: number }): { moves: Scored[]; depth: number; nodes: number } {
  // Moves more than `margin` below the best so far only need an upper bound, not an exact score:
  // no amount of noise will pick them. This cuts the search a lot.
  const margin = opts.margin ?? 400;
  const chess = new Chess(fen);
  const s: Search = { nodes: 0, deadline: Date.now() + opts.timeMs, stopped: false, qDepth: opts.qDepth ?? 4, tt: new Map(), killers: [] };
  const legal = genMoves(chess);
  let root = ordered(legal).map((m) => ({ m, san: I(chess)._moveToSan(m, legal) as string }));
  let best: Scored[] = root.map((r) => ({ san: r.san, score: 0 }));
  let done = 0;
  const deadline = s.deadline;
  for (let d = 1; d <= opts.maxDepth; d++) {
    // Always finish `minDepth` so strength doesn't drop on slow devices; the clock only limits extra depth.
    s.deadline = d <= (opts.minDepth ?? 1) ? Infinity : deadline;
    if (d > (opts.minDepth ?? 1) && Date.now() > deadline) break;
    const out: Scored[] = [];
    let bestV = -MATE - 1;
    for (const r of root) {
      make(chess, r.m);
      const alpha = bestV <= -MATE ? -MATE - 1 : bestV - margin;
      const v = -negamax(chess, d - 1, -MATE - 1, -alpha, 1, s, opts.quiescence);
      if (v > bestV) bestV = v;
      unmake(chess);
      if (s.stopped && d > 1) break;
      out.push({ san: r.san, score: v });
    }
    if (out.length === root.length) {
      best = out.sort((a, b) => b.score - a.score);
      done = d;
      // search the best moves first next time
      const rank = new Map(best.map((b, i) => [b.san, i]));
      root = root.sort((a, b) => rank.get(a.san)! - rank.get(b.san)!);
      if (best[0].score > MATE - 100) break; // found a forced mate
    }
    if (s.stopped) break;
  }
  return { moves: best, depth: done, nodes: s.nodes };
}

// ---------- Levels ----------
export type Level = "beginner" | "intermediate" | "advanced";

export interface LevelInfo {
  id: Level;
  name: string;
  elo: number;
  blurb: string;
  maxDepth: number;
  /** Depth always completed, however slow the device. */
  minDepth: number;
  timeMs: number;
  quiescence: boolean;
  /** Std-dev of random noise added to each move's score, in centipawns. */
  noise: number;
  /** Chance of ignoring the search and playing a random legal move. */
  randomMove: number;
  /** Plays book moves from the opening library when it can. */
  book: boolean;
}

export const LEVELS: LevelInfo[] = [
  { id: "beginner", name: "Beginner", elo: 600, blurb: "Hangs pieces and misses threats. Good for practising your openings with no pressure.", maxDepth: 1, minDepth: 1, timeMs: 400, quiescence: false, noise: 120, randomMove: 0.25, book: false },
  { id: "intermediate", name: "Intermediate", elo: 1050, blurb: "Sees simple tactics a move or two deep, but still slips up.", maxDepth: 2, minDepth: 2, timeMs: 800, quiescence: true, noise: 40, randomMove: 0.06, book: true },
  { id: "advanced", name: "Advanced", elo: 1600, blurb: "Calculates several moves ahead and punishes loose pieces.", maxDepth: 6, minDepth: 3, timeMs: 1500, quiescence: true, noise: 8, randomMove: 0, book: true },
];

export const levelInfo = (id: Level) => LEVELS.find((l) => l.id === id)!;

/** Box–Muller normal sample. */
function gauss(rng: () => number) {
  const u = Math.max(rng(), 1e-9);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rng());
}

export interface BotMove {
  san: string;
  /** Engine score of the chosen move (centipawns, bot's view), if it searched. */
  score?: number;
  depth: number;
  reason: "book" | "search" | "random" | "forced";
}

/** Pick the bot's move for `level`. `book` maps a position key to candidate SANs. */
export function chooseMove(fen: string, level: Level, opts: { rng?: () => number; book?: (fen: string) => string[] } = {}): BotMove | null {
  const L = levelInfo(level);
  const rng = opts.rng ?? Math.random;
  const chess = new Chess(fen);
  const legal = chess.moves();
  if (!legal.length) return null;
  if (legal.length === 1) return { san: legal[0], depth: 0, reason: "forced" };
  if (L.book && opts.book) {
    const cands = opts.book(fen).filter((m) => legal.includes(m));
    if (cands.length) return { san: cands[Math.floor(rng() * cands.length)], depth: 0, reason: "book" };
  }
  if (rng() < L.randomMove) return { san: legal[Math.floor(rng() * legal.length)], depth: 0, reason: "random" };
  const { moves, depth } = scoreMoves(fen, { maxDepth: L.maxDepth, minDepth: L.minDepth, timeMs: L.timeMs, quiescence: L.quiescence });
  // Never "randomly" miss a mate it has found; otherwise add noise so it doesn't play one fixed game.
  const noisy = moves.map((m) => ({ ...m, n: m.score > MATE - 100 ? m.score : m.score + gauss(rng) * L.noise }));
  noisy.sort((a, b) => b.n - a.n);
  return { san: noisy[0].san, score: noisy[0].score, depth, reason: "search" };
}

/** Position key for book lookups: placement, side, castling, en passant (no move counters). */
export const posKey = (fen: string) => fen.split(" ").slice(0, 4).join(" ");

export interface Analysis {
  /** Best move for the side to move (null if the game is over). */
  san: string | null;
  /** Score in centipawns from White's point of view. */
  cp: number;
  /** Moves until mate: positive = White mates, negative = Black mates. */
  mate?: number;
  depth: number;
}

/** Full-strength look at a position, for the eval bar and hints. */
export function analyze(fen: string, timeMs = 900): Analysis {
  const chess = new Chess(fen);
  const white = chess.turn() === "w" ? 1 : -1;
  if (chess.isCheckmate()) return { san: null, cp: -white * MATE, mate: 0, depth: 0 };
  if (chess.isGameOver()) return { san: null, cp: 0, depth: 0 };
  const { moves, depth } = scoreMoves(fen, { maxDepth: 8, minDepth: 3, timeMs, quiescence: true, margin: 1 });
  const best = moves[0];
  const out: Analysis = { san: best.san, cp: white * best.score, depth };
  if (Math.abs(best.score) > MATE - 100) {
    const plies = MATE - Math.abs(best.score); // plies to mate, from the side to move
    out.mate = white * Math.sign(best.score) * Math.ceil(plies / 2);
  }
  return out;
}
