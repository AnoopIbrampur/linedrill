import { describe, expect, it } from "vitest";
import { computeCoverage, countQueries, type PlayedMove } from "./coverage";
import { parsePgn, type Repertoire } from "./tree";
import { Chess } from "chess.js";

const rep = (pgn: string, side: "w" | "b"): Repertoire => ({ id: "t", name: "t", side, root: parsePgn(pgn).root, createdAt: 0 });

// Fake explorer keyed by the SAN path that leads to the position.
function fakeExplorer(table: Record<string, PlayedMove[]>) {
  const byFen = new Map<string, PlayedMove[]>();
  for (const [path, moves] of Object.entries(table)) {
    const c = new Chess();
    for (const s of path.split(" ").filter(Boolean)) c.move(s);
    byFen.set(c.fen(), moves);
  }
  const calls: string[] = [];
  return {
    calls,
    movesAt: async (fen: string) => {
      calls.push(fen);
      return byFen.get(fen) ?? [];
    },
  };
}

describe("computeCoverage", () => {
  it("scores the share of games that stay in book (black repertoire)", async () => {
    // Black answers 1.e4 and 1.d4 only. Real players: e4 60, d4 30, c4 10.
    const r = rep("1. e4 c6 *\n\n1. d4 d5 *", "b");
    const fx = fakeExplorer({ "": [{ san: "e4", games: 60 }, { san: "d4", games: 30 }, { san: "c4", games: 10 }] });
    const res = await computeCoverage(r, fx.movesAt);
    expect(res.score).toBeCloseTo(0.9);
    expect(res.gaps).toHaveLength(1);
    expect(res.gaps[0]).toMatchObject({ san: "c4", path: [], games: 10 });
    expect(res.gaps[0].reach).toBeCloseTo(0.1);
  });

  it("multiplies probabilities down the tree and ranks gaps by reach", async () => {
    // White: 1.e4, Black plays e5 (85%) or c5 (15%). After 1.e4 e5 2.Nf3, Black plays Nc6 (75) or d6 (25).
    const r = rep("1. e4 e5 2. Nf3 Nc6 3. Bb5 *", "w");
    const fx = fakeExplorer({
      e4: [{ san: "e5", games: 850 }, { san: "c5", games: 150 }],
      "e4 e5 Nf3": [{ san: "Nc6", games: 750 }, { san: "d6", games: 250 }],
    });
    const res = await computeCoverage(r, fx.movesAt);
    expect(res.score).toBeCloseTo(0.85 * 0.75);
    expect(res.gaps.map((g) => g.san)).toEqual(["d6", "c5"]); // 0.85*0.25 > 0.15
    expect(res.gaps.find((g) => g.san === "c5")!.reach).toBeCloseTo(0.15);
    expect(res.gaps.find((g) => g.san === "d6")!.path).toEqual(["e4", "e5", "Nf3"]);
    expect(res.positions).toBe(2);
  });

  it("treats rare positions as covered and doesn't query past the end of a line", async () => {
    const r = rep("1. e4 e5 2. Nf3 *", "w");
    const fx = fakeExplorer({ e4: [{ san: "e5", games: 5 }, { san: "c5", games: 5 }] }); // 10 games < minGames
    const res = await computeCoverage(r, fx.movesAt);
    expect(res.score).toBe(1);
    expect(res.gaps).toHaveLength(0);
    expect(countQueries(r)).toBe(1);
    expect(fx.calls).toHaveLength(1);
  });

  it("reports progress", async () => {
    const r = rep("1. e4 c6 2. d4 d5 *\n\n1. d4 d5 *", "b");
    const seen: [number, number][] = [];
    const fx = fakeExplorer({ "": [{ san: "e4", games: 50 }, { san: "d4", games: 50 }], "e4 c6": [{ san: "d4", games: 100 }] });
    await computeCoverage(r, fx.movesAt, { onProgress: (d, t) => seen.push([d, t]) });
    expect(countQueries(r)).toBe(2); // start position + after 1.e4 c6
    expect(seen).toEqual([[1, 2], [2, 2]]);
  });
});
