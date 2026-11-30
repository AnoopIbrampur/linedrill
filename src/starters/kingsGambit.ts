import type { Starter } from "./types";

export const kingsGambit: Starter = {
  id: "starter-kings-gambit",
  name: "King's Gambit",
  side: "w",
  tags: ["1.e4", "gambit", "aggressive"],
  blurb: "2.f4: the romantic gambit. Sacrifice the f-pawn to rip open the centre and the f-file.",
  pgn: `
1. e4 e5
2. f4 {Offer the f-pawn to deflect e5.} exf4
( 2... d5 {The Falkbeer.} 3. exd5 {Take the centre pawn.} exf4
  ( 3... e4 4. d3 {Undermine the e4 spearhead.} Nf6 5. dxe4 Nxe4 6. Nf3 )
  4. Nf3 Nf6 5. Bb5+ {Develop with check before Black recaptures d5.} c6 6. dxc6 Nxc6 7. d4 )
( 2... Bc5 {Declined: the bishop stops you castling.} 3. Nf3 d6 4. c3 {Prepare d4 to blunt the bishop.} Nf6 5. d4 exd4 6. cxd4 Bb4+ 7. Bd2 Bxd2+ 8. Nbxd2 {Big centre.} )
( 2... Nc6 3. Nf3 exf4 4. d4 {Take the full centre.} d5 5. exd5 Qxd5 6. Nc3 {Develop with tempo on the queen.} )
3. Nf3 {Stop ...Qh4+ and prepare to castle.} g5
( 3... d5 4. exd5 Nf6 5. Bb5+ c6 6. dxc6 Nxc6 7. d4 {Strong centre for the pawn.} )
( 3... Nf6 4. e5 {Kick the knight to the rim.} Nh5 5. d4 d6 6. Qe2 )
( 3... Be7 4. Bc4 Nf6 5. e5 Ng4 6. O-O {Castle; the f-file is yours.} )
4. h4 {Undermine the g5 pawn chain at once.} g4
5. Ne5 {The Kieseritzky: centralise with threats.} Nf6
( 5... d6 6. Nxg4 {Win a pawn back.} Nf6 7. Nxf6+ Qxf6 8. Nc3 {Lead in development.} )
6. Bc4 {Pressure f7.} d5
7. exd5 {Open the e-file.} Bd6
8. d4 {Protect the e5 knight and build the centre.}
*`,
};
