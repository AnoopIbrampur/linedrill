import type { Starter } from "./types";

export const smithMorra: Starter = {
  id: "starter-morra",
  name: "Smith-Morra Gambit",
  side: "w",
  tags: ["vs 1...c5", "gambit", "aggressive"],
  blurb: "Against the Sicilian: give a pawn for fast development and open files.",
  pgn: `
1. e4 c5
2. d4 {Challenge the Sicilian head-on.} cxd4
3. c3 {The Morra: offer a second pawn for rapid development.} dxc3
( 3... Nf6 4. e5 {Kick the knight; transposes to an Alapin with an extra tempo.} Nd5 5. Qxd4 {Win the pawn back with a strong queen.} e6 6. Nf3 Nc6 7. Qe4 )
( 3... d5 4. exd5 Qxd5 5. cxd4 {Pawn back; you have a free hand in the centre.} Nc6 6. Nf3 Bg4 7. Be2 )
( 3... d3 {Black declines by returning the pawn.} 4. Bxd3 Nc6 5. c4 {Maroczy-style bind with the bishop already out.} )
4. Nxc3 {Lead in development for the pawn.} Nc6
( 4... e6 5. Nf3 a6 6. Bc4 b5 7. Bb3 {Keep the bishop on the a2-g8 diagonal.} )
5. Nf3 d6
( 5... e6 6. Bc4 a6 7. O-O Nge7 8. Bg5 {Pin and harass; Black's development is slow.} )
6. Bc4 {Aim at f7 and e6.} e6
7. O-O Nf6
8. Qe2 {Free d1 for the rook.} Be7
9. Rd1 {Pressure the backward d6 pawn.} e5
10. h3 {Stop ...Bg4 and keep the knight on f3.}
*`,
};
