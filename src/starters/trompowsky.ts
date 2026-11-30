import type { Starter } from "./types";

export const trompowsky: Starter = {
  id: "starter-trompowsky",
  name: "Trompowsky Attack",
  side: "w",
  tags: ["1.d4", "offbeat", "aggressive"],
  blurb: "1.d4 Nf6 2.Bg5: sidestep the big Indian theory and take the game into your own territory on move two.",
  pgn: `
1. d4 Nf6 2. Bg5 {The Trompowsky: threaten to wreck Black's pawns.} Ne4
( 2... e6 3. e4 {Grab the centre while the knight is pinned in spirit.} h6 4. Bxf6 Qxf6 5. Nc3 d6 6. Qd2 g5 7. O-O-O {Opposite-side play with a big centre.} )
( 2... d5 3. Bxf6 exf6 4. e3 Bd6 5. c4 dxc4 6. Bxc4 O-O 7. Nc3 {Black's doubled f-pawns limit their minor pieces.} )
( 2... c5 3. Bxf6 gxf6 4. d5 Qb6 5. Qc1 {Cover b2 and keep the space.} f5 6. c3 )
( 2... g6 3. Bxf6 exf6 4. e3 Bg7 5. g3 O-O 6. Bg2 {Shut the g7 bishop out with c3 and a solid centre.} )
3. Bf4 {Keep the bishop; it will be useful on the h2–b8 diagonal.} c5
( 3... d5 4. e3 c5 5. Bd3 Nf6 6. c3 Nc6 7. Nd2 {A London-type set-up with an extra tempo of tension.} )
4. f3 {Kick the knight.} Qa5+ 5. c3 Nf6 6. Nd2 cxd4 7. Nb3 Qb6 8. Qxd4 Nc6 9. Qxb6 axb6 10. e4 {A queenless middlegame where White has the bigger centre.}
*

1. d4 d5 2. Bg5 {The same idea against 1...d5.} h6
( 2... Nf6 3. Bxf6 exf6 4. e3 Bd6 5. c4 dxc4 6. Bxc4 O-O 7. Nc3 )
( 2... c6 3. e3 Qb6 4. Qc1 {Cover b2 calmly.} )
3. Bh4 c6 4. e3 Qb6 5. Qc1 {Same remedy: b2 stays protected and the bishop stays put.}
*`,
};
