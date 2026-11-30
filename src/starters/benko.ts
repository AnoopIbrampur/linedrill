import type { Starter } from "./types";

export const benko: Starter = {
  id: "starter-benko",
  name: "Benko Gambit",
  side: "b",
  tags: ["vs 1.d4", "gambit", "positional"],
  blurb: "Give a queenside pawn for open a- and b-files and long-term pressure that lasts into the endgame.",
  pgn: `
1. d4 Nf6 2. c4 c5 3. d5 b5 {The Benko: open lines on the queenside.}
4. cxb5
( 4. Nf3 g6 5. cxb5 a6 {Gambit anyway; the plan does not change.} )
( 4. a4 b4 {Keep the queenside closed and play for ...e6 or ...d6, ...g6.} )
4... a6 5. bxa6
( 5. b6 d6 6. Nc3 Nbd7 {Win back the b6 pawn later with ...Nxb6 or ...Qxb6.} )
( 5. e3 g6 6. Nc3 Bg7 {Development first; the pawn on b5 isn't going anywhere.} )
5... Bxa6 6. Nc3 d6 7. e4 Bxf1 8. Kxf1 g6 {White can't castle; Black's pieces head for the queenside files.} 9. g3 Bg7 10. Kg2 O-O 11. Nf3 Nbd7
*

1. d4 Nf6 2. c4 c5 3. Nf3 cxd4 4. Nxd4 e6 5. Nc3 Bb4 {A Nimzo-style pin when White avoids d5.}
*

1. d4 Nf6 2. Nf3 c5 3. d5 b5 4. Bg5 Bb7 5. Bxf6 exf6 6. e4 a6 {The bishop pair and pressure on d5.}
*

1. d4 Nf6 2. Bg5 Ne4 3. Bf4 c5 4. f3 Qa5+ 5. c3 Nf6 6. d5 Qb6 {Hit b2 at once.}
*`,
};
