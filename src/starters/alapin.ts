import type { Starter } from "./types";

export const alapin: Starter = {
  id: "starter-alapin",
  name: "Alapin Sicilian (2.c3)",
  side: "w",
  tags: ["1.e4", "vs Sicilian", "solid"],
  blurb: "Meet 1...c5 with 2.c3 and d4: a classical centre and none of the Open Sicilian theory.",
  pgn: `
1. e4 c5 2. c3 {Prepare d4 so you can recapture with a pawn.} Nf6
( 2... d5 3. exd5 Qxd5 4. d4 Nf6 5. Nf3 Bg4 6. Be2 e6 7. O-O Nc6 8. Be3 cxd4 9. cxd4 Be7 10. Nc3 {Gain a tempo on the queen.} )
( 2... e6 3. d4 d5 4. exd5 exd5 5. Nf3 Nc6 6. Bb5 Bd6 7. dxc5 Bxc5 8. O-O Nge7 9. Nbd2 O-O 10. Nb3 {Play against the isolated d5 pawn.} )
( 2... Nc6 3. d4 cxd4 4. cxd4 d5 5. exd5 Qxd5 6. Nf3 e5 7. Nc3 Bb4 8. Bd2 Bxc3 9. Bxc3 e4 10. Ne5 )
( 2... d6 3. d4 Nf6 4. Bd3 Nc6 5. Nf3 g6 6. O-O Bg7 7. h3 O-O 8. Re1 {A big classical centre.} )
( 2... g6 3. d4 cxd4 4. cxd4 d5 5. e5 Nc6 6. Nc3 Bg7 7. Bb5 )
3. e5 {Chase the knight first.} Nd5 4. d4 cxd4 5. Nf3 Nc6
( 5... e6 6. cxd4 d6 7. Bc4 Nc6 8. O-O Be7 9. Qe2 O-O 10. Nc3 {Pressure on d5 and a space edge.} )
6. Bc4 Nb6 7. Bb3 d5 8. exd6 Qxd6 9. O-O {Develop fast; Na3–b5 is a common follow-up.}
*`,
};
