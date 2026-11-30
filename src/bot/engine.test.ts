import { describe, expect, it } from "vitest";
import { Chess } from "chess.js";
import { chooseMove, evaluate, scoreMoves, LEVELS, type Level } from "./engine";

// Deterministic RNG so tests don't flake.
function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

describe("evaluate", () => {
  it("is symmetric at the start and rewards material", () => {
    expect(evaluate(new Chess())).toBe(0);
    // White is up a queen; score is from the side to move's view.
    const up = "rnb1kbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
    expect(evaluate(new Chess(up))).toBeGreaterThan(800);
    expect(evaluate(new Chess(up.replace(" w ", " b ")))).toBeLessThan(-800);
  });
});

describe("chooseMove", () => {
  const levels = LEVELS.map((l) => l.id) as Level[];

  it("returns a legal move at every level", () => {
    const fen = "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3";
    for (const lv of levels) {
      const m = chooseMove(fen, lv, { rng: seeded(1) });
      expect(new Chess(fen).moves()).toContain(m!.san);
    }
  });

  it("returns null when there are no legal moves", () => {
    const mated = "rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3";
    expect(chooseMove(mated, "advanced")).toBeNull();
  });

  it("finds mate in one (intermediate and advanced)", () => {
    // Back-rank: Re8#
    const fen = "6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1";
    for (const lv of ["intermediate", "advanced"] as Level[]) {
      for (let s = 1; s <= 3; s++) expect(chooseMove(fen, lv, { rng: seeded(s * 7 + 3) })!.san).toBe("Re8#");
    }
  }, 20000);

  it("takes a hanging queen (intermediate and advanced)", () => {
    // Black queen on d4 is attacked by the e3 pawn and defended by nothing.
    const fen = "rnb1kbnr/pppp1ppp/8/4p3/3q4/4P3/PPPP1PPP/RNBQKBNR w KQkq - 0 3";
    for (const lv of ["intermediate", "advanced"] as Level[]) {
      for (let s = 1; s <= 3; s++) expect(chooseMove(fen, lv, { rng: seeded(s * 13 + 1) })!.san).toBe("exd4");
    }
  }, 20000);

  it("advanced sees a knight fork two moves deep", () => {
    // Nc7+ forks king and rook on a8.
    const fen = "r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1";
    expect(chooseMove(fen, "advanced", { rng: seeded(4) })!.san).toBe("Nc7+");
  }, 20000);

  it("beginner plays without seeing recaptures (no quiescence, 1 ply)", () => {
    // Over many seeds the beginner sometimes grabs a defended pawn with its queen.
    const fen = "rnbqkbnr/ppp2ppp/3p4/4p3/4P3/5Q2/PPPP1PPP/RNB1KBNR w KQkq - 0 3";
    const picks = new Set(Array.from({ length: 30 }, (_, i) => chooseMove(fen, "beginner", { rng: seeded(i + 1) })!.san));
    expect(picks.size).toBeGreaterThan(3); // varied, not one fixed move
  });

  it("uses book moves when the level allows it", () => {
    const fen = new Chess().fen();
    const book = () => ["e4"];
    expect(chooseMove(fen, "advanced", { rng: seeded(2), book })!.reason).toBe("book");
    expect(chooseMove(fen, "beginner", { rng: seeded(2), book })!.reason).not.toBe("book");
  });

  it("always completes the minimum depth, even with no time", () => {
    // Machine-independent: a 1 ms budget must still finish depth 3.
    const fen = "r1bq1rk1/pp2bppp/2n1pn2/2pp4/3P4/2PBPN2/PP1N1PPP/R1BQ1RK1 w - - 0 8";
    const r = scoreMoves(fen, { maxDepth: 6, minDepth: 3, timeMs: 1, quiescence: true });
    expect(r.depth).toBe(3);
  }, 20000);
});

describe("bookMoves", () => {
  it("knows main-line replies from the library and nothing for odd positions", async () => {
    const { bookMoves } = await import("./book");
    const start = bookMoves(new Chess().fen());
    expect(start).toEqual(expect.arrayContaining(["e4", "d4", "c4", "Nf3"]));
    const afterE4 = new Chess();
    afterE4.move("e4");
    expect(bookMoves(afterE4.fen())).toEqual(expect.arrayContaining(["c5", "e5", "c6", "e6"]));
    const odd = new Chess();
    for (const m of ["a4", "h5", "Ra3", "Rh6"]) odd.move(m);
    expect(bookMoves(odd.fen())).toEqual([]);
  });
});

describe("analyze", () => {
  it("reports scores from White's view and finds mates", async () => {
    const { analyze } = await import("./engine");
    expect(analyze(new Chess().fen(), 300).cp).toBeLessThan(80);
    const m1 = analyze("6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1", 500);
    expect(m1).toMatchObject({ san: "Re8#", mate: 1 });
    // Same idea with Black to mate: score must be negative for White.
    const m1b = analyze("4r1k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1", 500);
    expect(m1b.san).toBe("Re1#");
    expect(m1b.mate).toBe(-1);
    // Black up a queen, Black to move: White's view is very negative.
    expect(analyze("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNB1KBNR b KQkq - 0 1", 300).cp).toBeLessThan(-700);
    const mated = analyze("rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3");
    expect(mated).toMatchObject({ san: null, mate: 0 });
    expect(mated.cp).toBeLessThan(0);
  }, 20000);
});
