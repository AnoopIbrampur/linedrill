import { describe, expect, it, vi } from "vitest";
vi.mock("./store", () => ({ data: { settings: { sound: false } } }));
import { moveSound } from "./sfx";

describe("moveSound", () => {
  it("picks the sound from the SAN", () => {
    expect(moveSound("e4")).toBe("move");
    expect(moveSound("Nxe5")).toBe("capture");
    expect(moveSound("O-O")).toBe("castle");
    expect(moveSound("O-O-O")).toBe("castle");
    expect(moveSound("e8=Q")).toBe("promote");
    expect(moveSound("Bb5+")).toBe("check");
    expect(moveSound("Qxf7#")).toBe("mate");
  });
  it("lets check win over capture, castling and promotion", () => {
    expect(moveSound("Bxf7+")).toBe("check");
    expect(moveSound("O-O+")).toBe("check");
    expect(moveSound("exd8=Q+")).toBe("check");
  });
});
