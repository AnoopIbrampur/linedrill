import type { Starter } from "./types";

export const caroKann: Starter = {
  id: "starter-caro",
  name: "Caro-Kann Defense",
  side: "b",
  tags: ["vs 1.e4", "solid"],
  blurb: "Solid answer to 1.e4: ...c6 and ...d5, with a free light-squared bishop.",
  pgn: `
1. e4 c6 {Prepare ...d5 while keeping the c8 bishop free.}
2. d4 d5 {Challenge e4 right away.}
3. Nc3
( 3. e5 {The Advance.} 3... Bf5 {Develop the bishop outside the pawn chain before ...e6.}
  4. Nf3
  ( 4. Nc3 e6 5. g4 {White chases the bishop.} Bg6 6. Nge2 c5 {Strike back at the centre; the pawns on the kingside can become targets.} )
  4... e6 {Now ...e6 is fine; the bishop is already out.}
  5. Be2 c5 {Hit White's chain at its base.} 6. Be3 cxd4 7. Nxd4 Ne7 {Knight heads for c6 or g6.} )
( 3. exd5 {The Exchange.} 3... cxd5 {Recapture with the c-pawn for a balanced centre.}
  4. Bd3
  ( 4. c4 {The Panov: White accepts an isolated pawn for activity.} Nf6 5. Nc3 e6 6. Nf3 Be7 {Solid development; target the d4 pawn later.} )
  4... Nc6 {Pressure on d4.}
  5. c3 Nf6 6. Bf4 Bg4 {Develop the bishop actively before ...e6.} 7. Qb3 Qd7 {Defend b7 without loosening anything.} )
( 3. Nd2 dxe4 4. Nxe4 Bf5 {Same plan as 3.Nc3.} 5. Ng3 Bg6 )
( 3. f3 {The Fantasy variation.} 3... e6 {Keep the centre closed and solid.} 4. Nc3 Bb4 {Pin the knight and pressure e4.} )
3... dxe4 {Take on e4; the bishop will develop with tempo.}
4. Nxe4 Bf5 {The classical move: develop with tempo on the knight.}
5. Ng3 Bg6 {Retreat, keeping the bishop on the b1-h7 diagonal.}
6. h4 h6 {Make a hole for the bishop so h5 doesn't trap it.}
7. Nf3 Nd7 {Stop Ne5 and prepare ...Ngf6.}
8. h5 Bh7 9. Bd3 Bxd3 {Trade off White's best attacking piece.}
10. Qxd3 e6 {Solid structure; ...Ngf6, ...Be7 and ...O-O next.}
*

1. e4 c6 2. Nc3 d5 3. Nf3 Bg4 {Pin the knight; you are happy to trade it.} 4. h3 Bxf3 5. Qxf3 e6 {Solid; White has the bishop pair but no targets.} *

1. e4 c6 2. c4 d5 {Hit the centre anyway.} 3. exd5 cxd5 4. cxd5 Nf6 {Win the pawn back with ...Nxd5.} *`,
};
