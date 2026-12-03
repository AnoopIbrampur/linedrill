// Game review: classify every move by how much winning chance it gave away, chess.com style.
// Pure logic; the engine analyses come in from the worker.
import type { Analysis } from "./bot/engine";
import type { Side } from "./tree";

export type MoveClass = "book" | "best" | "excellent" | "good" | "inaccuracy" | "mistake" | "blunder";

export const CLASS_INFO: Record<MoveClass, { label: string; glyph: string; article: string }> = {
  book: { label: "Book", glyph: "", article: "a book move" },
  best: { label: "Best", glyph: "★", article: "the best move" },
  excellent: { label: "Excellent", glyph: "!", article: "excellent" },
  good: { label: "Good", glyph: "✓", article: "good" },
  inaccuracy: { label: "Inaccuracy", glyph: "?!", article: "an inaccuracy" },
  mistake: { label: "Mistake", glyph: "?", article: "a mistake" },
  blunder: { label: "Blunder", glyph: "??", article: "a blunder" },
};
export const CLASS_ORDER: MoveClass[] = ["book", "best", "excellent", "good", "inaccuracy", "mistake", "blunder"];

/** White's winning chance (0–100) from an evaluation. Same curve Lichess uses. */
export function winPct(a: Pick<Analysis, "cp" | "mate">): number {
  if (a.mate !== undefined) return a.mate > 0 || (a.mate === 0 && a.cp > 0) ? 100 : 0;
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * a.cp)) - 1);
}

/** Win-chance points lost → class. Thresholds are in percentage points of winning chance. */
export function classify(loss: number, isBest: boolean): MoveClass {
  if (isBest) return "best";
  if (loss < 2) return "excellent";
  if (loss < 5) return "good";
  if (loss < 10) return "inaccuracy";
  if (loss < 20) return "mistake";
  return "blunder";
}

/** Per-move accuracy from win-chance lost (the Lichess formula), 0–100. */
export const moveAccuracy = (loss: number) => Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * Math.max(0, loss)) - 3.1669));

export interface ReviewedMove {
  ply: number; // 1-based: position after this move is history index `ply`
  san: string;
  color: Side;
  cls: MoveClass;
  /** Winning chance lost by the mover, in percentage points. */
  loss: number;
  /** Engine's best move in the position before this one (null if the game was already over). */
  bestSan: string | null;
  /** Evaluation after the move (White's view). */
  after: Analysis;
}

export interface Review {
  moves: ReviewedMove[];
  accuracy: Record<Side, number>;
  counts: Record<Side, Record<MoveClass, number>>;
}

/**
 * `analyses[i]` is the engine's look at the position after `i` plies (0 = start), so there is one
 * more analysis than moves. `isBook(i)` says whether move i+1 is in the opening book.
 */
export function buildReview(sans: string[], colors: Side[], analyses: Analysis[], isBook: (i: number) => boolean): Review {
  const counts = { w: emptyCounts(), b: emptyCounts() };
  const accSum = { w: 0, b: 0 };
  const accN = { w: 0, b: 0 };
  let inBook = true;
  const moves: ReviewedMove[] = sans.map((san, i) => {
    const color = colors[i];
    const before = analyses[i];
    const after = analyses[i + 1];
    const wb = winPct(before), wa = winPct(after);
    const loss = Math.max(0, color === "w" ? wb - wa : wa - wb);
    inBook = inBook && isBook(i);
    const cls: MoveClass = inBook ? "book" : classify(loss, before.san === san);
    counts[color][cls]++;
    accSum[color] += inBook ? 100 : moveAccuracy(loss);
    accN[color]++;
    return { ply: i + 1, san, color, cls, loss, bestSan: before.san, after };
  });
  const accuracy = { w: accN.w ? accSum.w / accN.w : 100, b: accN.b ? accSum.b / accN.b : 100 };
  return { moves, accuracy, counts };
}

function emptyCounts(): Record<MoveClass, number> {
  return { book: 0, best: 0, excellent: 0, good: 0, inaccuracy: 0, mistake: 0, blunder: 0 };
}

/** "+1.3", "−0.4", "M3", "1-0". */
export function evalText(a: Pick<Analysis, "cp" | "mate">): string {
  if (a.mate !== undefined) return a.mate === 0 ? (a.cp > 0 ? "1-0" : "0-1") : `${a.mate > 0 ? "" : "−"}M${Math.abs(a.mate)}`;
  const p = a.cp / 100;
  return `${p >= 0 ? "+" : "−"}${Math.abs(p).toFixed(1)}`;
}
