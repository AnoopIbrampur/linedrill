import type { Starter } from "./types";

export const reti: Starter = {
  id: "starter-reti",
  name: "Réti Opening",
  side: "w",
  tags: ["1.Nf3", "flexible", "fianchetto"],
  blurb: "1.Nf3 and 2.c4: attack the centre from the side instead of occupying it.",
  pgn: `
1. Nf3 {Flexible: no pawn commitment yet.} d5 2. c4 {Hit d5 from the flank.} d4
( 2... e6 3. g3 Nf6 4. Bg2 Be7 5. O-O O-O 6. b3 c5 7. Bb2 Nc6 8. e3 {Double fianchetto pressure on the long diagonals.} )
( 2... c6 3. b3 Nf6 4. g3 Bf5 5. Bg2 e6 6. Bb2 Nbd7 7. O-O h6 8. d3 Be7 9. Nbd2 O-O )
( 2... dxc4 3. e3 Nf6 4. Bxc4 e6 5. O-O c5 6. d4 {Transpose to a comfortable Queen's Gambit Accepted.} )
3. g3 {Against the space grab, fianchetto and undermine with e3 or b4.} Nc6 4. Bg2 e5 5. d3 Nf6 6. O-O Be7 7. e3 O-O 8. exd4 exd4 9. Re1 {The e-file and the long diagonal both point at Black's camp.}
*

1. Nf3 Nf6 2. g3 {Keep it a pure Réti set-up.} d5
( 2... g6 3. Bg2 Bg7 4. O-O O-O 5. d3 d6 6. e4 )
( 2... b6 3. Bg2 Bb7 4. O-O e6 5. c4 Be7 6. Nc3 )
3. Bg2 c6 4. O-O Bg4 5. d3 Nbd7 6. Nbd2 e5 7. e4 {Fight for the centre once Black has committed.}
*

1. Nf3 c5 2. c4 {Symmetrical English territory.} Nf6 3. Nc3 Nc6 4. g3 d5 5. cxd5 Nxd5 6. Bg2 Nc7 7. O-O e5 {Black clamps d4 with c5 and e5.} 8. d3 {Now a3, Rb1 and b4 to undermine the c5 pawn.}
*`,
};
