import type { Side } from "../tree";

export interface Starter {
  id: string;
  name: string;
  side: Side;
  blurb: string;
  tags: string[]; // e.g. "1.e4", "solid", "gambit"
  pgn: string;
}
