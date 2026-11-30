import { describe, expect, it } from "vitest";
import { material, moveRows } from "./gameui";

const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

describe("moveRows", () => {
  it("pairs moves into numbered rows from the start", () => {
    expect(moveRows(START, ["e4", "e5", "Nf3"])).toEqual([
      { num: 1, w: { san: "e4", i: 1 }, b: { san: "e5", i: 2 } },
      { num: 2, w: { san: "Nf3", i: 3 } },
    ]);
  });
  it("starts with a Black move when the position has Black to move", () => {
    const fen = "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1";
    expect(moveRows(fen, ["c5", "Nf3"])).toEqual([
      { num: 1, b: { san: "c5", i: 1 } },
      { num: 2, w: { san: "Nf3", i: 2 } },
    ]);
  });
  it("is empty with no moves", () => {
    expect(moveRows(START, [])).toEqual([]);
  });
});

describe("material", () => {
  it("is level at the start", () => {
    expect(material(START)).toEqual({ captured: { w: [], b: [] }, diff: 0 });
  });
  it("counts captures and the material lead", () => {
    // 1.e4 d5 2.exd5 Qxd5 3.Nc3 Qxg2?? 4.Bxg2 : white is a queen up for two pawns
    const fen = "rnb1kbnr/ppp1pppp/8/8/8/2N5/PPPP1PBP/R1BQK1NR b KQkq - 0 4";
    const m = material(fen);
    expect(m.captured.w).toEqual(["p", "q"]);
    expect(m.captured.b).toEqual(["p", "p"]);
    expect(m.diff).toBe(8);
  });
});
