import type { Starter } from "./types";

export const english: Starter = {
  id: "starter-english",
  name: "English Opening",
  side: "w",
  tags: ["1.c4", "positional"],
  blurb: "1.c4 with a kingside fianchetto: a reversed Sicilian with an extra tempo.",
  pgn: `
1. c4 {Control d5 from the side.} e5
( 1... c5 {Symmetrical English.} 2. Nc3 Nc6 3. g3 g6 4. Bg2 Bg7 5. Nf3 Nf6 6. O-O O-O 7. d4 {Break the symmetry in the centre.} cxd4 8. Nxd4 )
( 1... Nf6 2. Nc3 e6
  ( 2... g6 3. e4 {Grab the centre against the King's Indian setup.} d6 4. d4 Bg7 5. Be2 O-O 6. Nf3 )
  3. e4 {The Flohr-Mikenas: take the centre with tempo.} d5 4. e5 {Kick the knight.} d4 5. exf6 dxc3 6. bxc3 Qxf6 7. d4 {Big centre, easy development.} )
( 1... e6 2. Nc3 d5 3. d4 {Transpose to a Queen's Gambit.} Nf6 4. cxd5 exd5 5. Bg5 {Exchange QGD structure: aim for a minority attack.} )
( 1... c6 2. Nf3 d5 3. e3 {Solid; keep options for d4 or b3.} Nf6 4. Nc3 )
2. Nc3 {Control d5 again.} Nf6
( 2... Nc6 3. g3 g6 4. Bg2 Bg7 5. d3 d6 6. e4 {The Botvinnik setup: clamp d5.} )
3. Nf3 Nc6
4. g3 {Fianchetto: the g2 bishop will rule the long diagonal.} d5
( 4... Bb4 5. Bg2 O-O 6. O-O e4 7. Ng5 {Hit the e4 pawn.} Bxc3 8. bxc3 Re8 9. f3 {Break up Black's spearhead.} )
5. cxd5 {A reversed Sicilian Dragon: you're the one with the extra tempo.} Nxd5
6. Bg2 {The bishop presses on d5 and b7.} Nb6
7. O-O Be7
8. d3 {Quiet: aim for a3 and b4 on the queenside.} O-O
9. Be3 {Develop and eye the b6 knight.}
*`,
};
