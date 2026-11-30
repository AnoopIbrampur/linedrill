import type { Starter } from "./types";

export const vienna: Starter = {
  id: "starter-vienna",
  name: "Vienna Game",
  side: "w",
  tags: ["1.e4", "aggressive"],
  blurb: "2.Nc3 then f4: an early kingside punch against 1...e5 that most players don't prepare for.",
  pgn: `
1. e4 e5
2. Nc3 {The Vienna: keep the f-pawn free for f4.} Nf6
( 2... Nc6 3. Bc4 {Aim at f7.} Nf6
  ( 3... Bc5 4. Qg4 {Hit g7 at once.} g6 5. Qf3 {Now f7 is the target.} Nf6 6. Nge2 )
  4. d3 {Solid; f4 comes next.} Bc5 5. f4 {The Vienna break.} d6 6. Nf3 )
( 2... Bc5 3. Nf3 {Develop and attack e5.} d6 4. d4 {Strike in the centre.} exd4 5. Nxd4 Nf6 6. Be2 )
3. f4 {The Vienna Gambit: attack e5 and open the f-file.} d5
( 3... exf4 4. e5 {Kick the knight away.} Ng8 5. Nf3 {Develop; you'll win back f4 later.} d6 6. d4 )
( 3... d6 4. Nf3 Nc6 5. Bc4 {Classic setup; f4xe5 and the f-file are coming.} )
4. fxe5 {Gain space and open the f-file.} Nxe4
5. Nf3 {Calm development; d4 next.} Be7
6. d4 {Big centre.} O-O
7. Bd3 {Challenge the strong e4 knight.} f5
8. exf6 {Take en passant to open lines toward Black's king.} Bxf6
9. O-O {Castle into the half-open f-file.}
*`,
};
