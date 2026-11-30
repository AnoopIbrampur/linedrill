import type { Starter } from "./types";

export const catalan: Starter = {
  id: "starter-catalan",
  name: "Catalan",
  side: "w",
  tags: ["1.d4", "positional", "fianchetto"],
  blurb: "Queen's Gambit plus a fianchettoed bishop on g2 that bears down on the long diagonal for the whole game.",
  pgn: `
1. d4 Nf6 2. c4 e6 3. g3 {The Catalan: the g2 bishop will aim straight at b7 and the queenside.} d5
( 3... Bb4+ 4. Bd2 Be7 {Black lets the bishop retreat; the Bd2 is not misplaced.} 5. Bg2 d5 6. Nf3 O-O 7. O-O )
( 3... c5 4. d5 exd5 5. cxd5 d6 6. Nc3 g6 7. Bg2 Bg7 8. Nf3 O-O 9. O-O {A Benoni where your bishop is already on its best diagonal.} )
4. Bg2 Be7
( 4... dxc4 {The Open Catalan: Black grabs the pawn.} 5. Nf3 Be7
  ( 5... Bb4+ 6. Bd2 a5 7. Qc2 Bxd2+ 8. Qxd2 c6 9. a4 b5 10. axb5 cxb5 11. Qg5 {Fork: g7 and b5 are both hit.} )
  6. O-O O-O 7. Qc2 {Win the pawn back on c4 with tempo.} a6 8. Qxc4 b5 9. Qc2 Bb7 10. Bd2 {Bishop to a5 or the long diagonal next; keep pressure on c7.} )
5. Nf3 O-O 6. O-O dxc4
( 6... Nbd7 {Closed Catalan.} 7. Qc2 c6 8. Nbd2 b6 9. e4 Bb7 10. b3 {Slow pressure: e4 and the g2 bishop squeeze Black.} )
( 6... c6 7. Qc2 b6 8. Nbd2 Bb7 9. e4 Nbd7 10. b3 )
7. Qc2 a6 8. Qxc4 b5 9. Qc2 Bb7 10. Bd2 {The main line: Ba5 or Rc1 next and the c7 square is a long-term target.}
*

1. d4 d5 2. c4 e6 3. Nf3 Nf6 4. g3 {Same Catalan setup by a Queen's Gambit move order.} Be7
( 4... dxc4 5. Bg2 a6 6. O-O b5 7. Ne5 c6 8. a4 {Undermine the b5 pawn chain.} )
5. Bg2 O-O 6. O-O dxc4 7. Qc2 a6 8. Qxc4 b5 9. Qc2 Bb7 10. Bd2
*

1. d4 d5 2. c4 c6 3. Nf3 Nf6 4. g3 {Catalan setup against the Slav.} Bf5
( 4... dxc4 5. Bg2 b5 6. a4 {Hit the pawn chain before Black consolidates.} )
5. Bg2 e6 6. O-O Nbd7 7. Qb3 {Pressure on b7 now that the bishop has left c8.} Qb6 8. Nc3
*`,
};
