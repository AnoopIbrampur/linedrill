import type { Starter } from "./types";

export const qgd: Starter = {
  id: "starter-qgd",
  name: "Queen's Gambit Declined",
  side: "b",
  tags: ["vs 1.d4", "classical", "solid"],
  blurb: "Classical answer to 1.d4: hold d5 with ...e6 and develop smoothly.",
  pgn: `
1. d4 d5 {Meet the centre pawn head-on.}
2. c4 e6 {Decline the gambit; d5 stays protected.}
3. Nc3 Nf6 {Develop and guard d5 again.}
4. Bg5
( 4. Nf3 Be7 5. Bf4 O-O 6. e3 c5 {Strike the centre once castled.} 7. dxc5 Bxc5 {Recapture with development.} )
( 4. cxd5 exd5 {Open the c8 bishop's diagonal.} 5. Bg5 Be7 6. e3 c6 {The Carlsbad structure: support d5 and keep it simple.} 7. Bd3 Nbd7 8. Qc2 O-O )
4... Be7 {Break the pin before anything else.}
5. e3 O-O {Castle early.}
6. Nf3 h6 {Ask the bishop a question.}
7. Bh4 b6 {The Tartakower: the c8 bishop goes to b7.}
*

1. d4 d5 2. c4 e6 3. Nf3 Nf6 4. g3 {The Catalan.} Be7 5. Bg2 O-O 6. O-O dxc4 {Take the pawn when White has castled; hold it or return it for easy development.} *

1. d4 d5 2. c4 e6 3. cxd5 exd5 4. Nc3 Nf6 5. Bg5 c6 {Solid support for d5.} *

1. d4 d5 2. Nf3 Nf6 3. c4 e6 {Transpose to the QGD.} 4. Nc3 Be7 *

1. d4 d5 2. Bf4 Nf6 {Against the London.} 3. e3 e6 4. Nf3 c5 {Hit d4 before White's setup is complete.} 5. c3 Nc6 *

1. d4 d5 2. e3 Nf6 3. Bd3 c5 {Against the Colle, take space with ...c5.} 4. c3 Nc6 *`,
};
