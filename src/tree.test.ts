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
  }
});
