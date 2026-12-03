import { describe, expect, it } from "vitest";
import { buildReview, classify, evalText, moveAccuracy, winPct } from "./review";
import type { Analysis } from "./bot/engine";

const A = (cp: number, san: string | null = "x", mate?: number): Analysis => ({ cp, san, mate, depth: 3 });

describe("winPct", () => {
  it("is 50 at equality, symmetric, and saturates for mates", () => {
    expect(winPct(A(0))).toBeCloseTo(50);
    expect(winPct(A(300)) + winPct(A(-300))).toBeCloseTo(100);
    expect(winPct(A(300))).toBeGreaterThan(70);
    expect(winPct(A(99999, null, 2))).toBe(100);
    expect(winPct(A(-99999, null, -1))).toBe(0);
    expect(winPct(A(99999, null, 0))).toBe(100); // Black is checkmated
  });
});

describe("classify", () => {
  it("maps win-chance loss to classes", () => {
    expect(classify(30, true)).toBe("best");
    expect(classify(1, false)).toBe("excellent");
    expect(classify(3, false)).toBe("good");
    expect(classify(7, false)).toBe("inaccuracy");
    expect(classify(15, false)).toBe("mistake");
    expect(classify(40, false)).toBe("blunder");
  });
  it("accuracy is 100 for no loss and falls with loss", () => {
    expect(moveAccuracy(0)).toBeCloseTo(100, 0);
    expect(moveAccuracy(20)).toBeLessThan(50);
  });
});

describe("buildReview", () => {
  it("scores each move from the mover's point of view and tracks book moves", () => {
    // 1.e4 (book) e5 (book) 2.Qh5 (out of book, fine) Nc6 3.Qxf7?? hangs... modelled with evals.
    const sans = ["e4", "e5", "Qh5", "Nf6", "Qxe5+"];
    const colors = ["w", "b", "w", "b", "w"] as const;
    const analyses = [
      A(30, "e4"), // start, best e4
      A(30, "e5"), // after e4
      A(30, "Nf3"), // after e5, best Nf3
      A(0, "Nc6"), // after Qh5 (lost 30cp: small)
      A(500, "Qxe5+"), // after Nf6?? Black hangs e5 with check: big loss for Black
      A(520, "Be7"), // after Qxe5+, White played the best move
    ];
    const book = (i: number) => i < 2;
    const r = buildReview(sans, [...colors], analyses, book);
    expect(r.moves.map((m) => m.cls)).toEqual(["book", "book", "good", "blunder", "best"]);
    expect(r.moves[3].bestSan).toBe("Nc6");
    expect(r.counts.b.blunder).toBe(1);
    expect(r.counts.w.book).toBe(1);
    expect(r.accuracy.w).toBeGreaterThan(r.accuracy.b);
  });

  it("stops counting book once a move leaves it", () => {
    const r = buildReview(["e4", "a6", "d4"], ["w", "b", "w"], [A(30, "e4"), A(30, "c5"), A(40, "d4"), A(40, "x")], (i) => i !== 1);
    expect(r.moves.map((m) => m.cls)).toEqual(["book", "excellent", "best"]);
  });
});

describe("evalText", () => {
  it("formats pawns and mates", () => {
    expect(evalText(A(134))).toBe("+1.3");
    expect(evalText(A(-40))).toBe("−0.4");
    expect(evalText(A(99999, null, 3))).toBe("M3");
    expect(evalText(A(-99999, null, -2))).toBe("−M2");
    expect(evalText(A(-99999, null, 0))).toBe("0-1");
  });
});
