import { describe, expect, it } from "vitest";
import { listLines, parsePgn, toPgn, type Repertoire, countNodes } from "./tree";
import { STARTERS } from "./starters";

const rep = (pgn: string, side: "w" | "b" = "w"): Repertoire => ({
  id: "t",
  name: "t",
  side,
  root: parsePgn(pgn).root,
  createdAt: 0,
});

describe("parsePgn", () => {
  it("keeps nested variations as separate lines", () => {
    const r = rep("1. e4 e5 (1... c5 2. Nf3 (2. c3 d5) d6) 2. Nf3 Nc6 3. Bb5 *");
    const ids = listLines(r).map((l) => l.id).sort();
    // white repertoire: lines end on white's move, trailing black moves trimmed
    expect(ids).toEqual(["e4 c5 Nf3", "e4 c5 c3", "e4 e5 Nf3 Nc6 Bb5"].sort());
  });

  it("merges multiple games and transpositions share prefixes", () => {
    const r = rep("1. d4 d5 2. c4 *\n\n1. d4 d5 2. Bf4 *\n\n1. d4 Nf6 2. c4 *");
    expect(listLines(r)).toHaveLength(3);
    expect(r.root).toHaveLength(1); // single 1.d4 node
  });

  it("keeps comments", () => {
    const r = rep("1. e4 {best by test} e5 *");
    expect(r.root[0].comment).toBe("best by test");
  });

  it("warns on illegal moves instead of crashing", () => {
    const res = parsePgn("1. e4 e5 2. Ke2 *");
    const bad = parsePgn("1. e4 e5 2. Qh6 *");
    expect(res.warnings).toHaveLength(0);
    expect(bad.warnings.length).toBeGreaterThan(0);
  });

  it("black repertoire lines end on black's move", () => {
    const r = rep("1. e4 c6 2. d4 d5 3. Nc3 *", "b");
    expect(listLines(r).map((l) => l.id)).toEqual(["e4 c6 d4 d5"]);
  });

  it("round-trips through toPgn", () => {
    const r = rep("1. e4 {a} e5 (1... c5 {b} 2. Nf3 (2. c3 d5) d6) 2. Nf3 Nc6 3. Bb5 *");
    const again = rep(toPgn(r));
    expect(listLines(again).map((l) => l.id).sort()).toEqual(listLines(r).map((l) => l.id).sort());
    expect(countNodes(again.root)).toBe(countNodes(r.root));
    expect(again.root[0].comment).toBe("a");
  });
});

describe("starter repertoires", () => {
  for (const s of STARTERS) {
    it(`${s.name} parses cleanly`, () => {
      const res = parsePgn(s.pgn);
      expect(res.warnings).toEqual([]);
      const lines = listLines({ id: s.id, name: s.name, side: s.side, root: res.root, createdAt: 0 });
      expect(lines.length).toBeGreaterThanOrEqual(5);
      // every user move in a line should be the only user option at that point (true repertoire)
      for (const l of lines) expect(l.userMoves).toBeGreaterThan(0);
    });
    it(`${s.name} gives exactly one answer wherever it's your move`, () => {
      const root = parsePgn(s.pgn).root;
      const bad: string[] = [];
      const walk = (nodes: typeof root, ply: number, path: string[]) => {
        const mine = (ply % 2 === 0 ? "w" : "b") === s.side;
        if (mine && nodes.length > 1) bad.push(`${path.join(" ") || "start"} -> ${nodes.map((n) => n.san).join("/")}`);
        for (const n of nodes) walk(n.children, ply + 1, [...path, n.san]);
      };
      walk(root, 0, []);
      expect(bad).toEqual([]);
    });
  }
});

import { reconcileProgress, cleanComment } from "./tree";

describe("reconcileProgress", () => {
  const fresh = (s: { reviews: number; due: number }) => ({ ...s, due: 0 });
  it("carries a learned line's state to its extension", () => {
    const r = rep("1. e4 e5 2. Nf3 *");
    const prog: Record<string, { reviews: number; due: number }> = { "e4 e5 Nf3": { reviews: 5, due: 999 } };
    parsePgn("1. e4 e5 2. Nf3 Nc6 3. Bb5 *", r.root); // extend by an opponent+user pair
    const ids = listLines(r).map((l) => l.id);
    expect(reconcileProgress(prog, ids, fresh)).toBe(true);
    expect(prog["e4 e5 Nf3 Nc6 Bb5"]).toEqual({ reviews: 5, due: 0 });
    expect(prog["e4 e5 Nf3"]).toBeUndefined();
  });
  it("splits to every branch when a leaf gains multiple replies", () => {
    const r = rep("1. e4 e5 2. Nf3 Nc6 (2... d6 3. d4) 3. Bb5 *");
    const prog = { "e4 e5 Nf3": { reviews: 2, due: 9 } };
    reconcileProgress(prog, listLines(r).map((l) => l.id), fresh);
    expect(Object.keys(prog).sort()).toEqual(["e4 e5 Nf3 Nc6 Bb5", "e4 e5 Nf3 d6 d4"]);
  });
  it("keeps state of pruned lines and leaves matching ids alone", () => {
    const prog = { "d4 d5 c4": { reviews: 1, due: 1 }, "e4 e5 Nf3": { reviews: 3, due: 3 } };
    expect(reconcileProgress(prog, ["e4 e5 Nf3"], fresh)).toBe(false);
    expect(prog["d4 d5 c4"].reviews).toBe(1);
  });
});

describe("cleanComment", () => {
  it("strips lichess arrows/evals but keeps text", () => {
    expect(cleanComment("[%cal Gc2c4,Re2e4] Take space. [%eval 0.31]")).toBe("Take space.");
    expect(cleanComment("[%csl Gd5]")).toBeUndefined();
    const r = rep("1. d4 {[%cal Gc2c4] Take space.} d5 *");
    expect(r.root[0].comment).toBe("Take space.");
  });
});

import { pickPuzzle } from "./tree";

describe("pickPuzzle", () => {
  const white = rep("1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 *");
  const wLine = listLines(white)[0];
  it("starts on a user move past the first move", () => {
    for (const r of [0, 0.3, 0.6, 0.99]) {
      const p = pickPuzzle(wLine, "w", () => r);
      expect(p.fromPly % 2).toBe(0);
      expect(p.fromPly).toBeGreaterThanOrEqual(2);
      expect(p.userMoves).toBeGreaterThanOrEqual(1);
      expect(p.userMoves).toBeLessThanOrEqual(3);
    }
  });
  it("caps the number of moves at what's left in the line", () => {
    const p = pickPuzzle(wLine, "w", () => 0.99); // last user ply: 4.c3
    expect(wLine.nodes[p.fromPly].san).toBe("c3");
    expect(p.userMoves).toBe(1);
  });
  it("works for black and for very short lines", () => {
    const b = rep("1. e4 c6 2. d4 d5 *", "b");
    const p = pickPuzzle(listLines(b)[0], "b", () => 0);
    expect(p.fromPly).toBe(3);
    const short = rep("1. e4 c6 *", "b");
    expect(pickPuzzle(listLines(short)[0], "b", () => 0).fromPly).toBe(1);
  });
});
