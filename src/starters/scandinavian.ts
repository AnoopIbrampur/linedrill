import type { Starter } from "./types";

export const scandinavian: Starter = {
  id: "starter-scandi",
  name: "Scandinavian Defense",
  side: "b",
  tags: ["vs 1.e4", "low-theory"],
  blurb: "1...d5: challenge e4 on move one. Small amount of theory, clear plans.",
  pgn: `
1. e4 d5 {Hit e4 immediately.}
2. exd5
( 2. e5 {Advance.} 2... Bf5 {Get the bishop out before ...e6.} 3. d4 e6 4. Nf3 c5 {French-style counter, with a good bishop.} )
( 2. Nc3 d4 {Gain space with tempo.} 3. Nce2 e5 )
( 2. d4 {Blackmar-Diemer Gambit.} 2... dxe4 3. Nc3 Nf6 4. f3 exf3 {Take it.} 5. Nxf3 Bg4 6. h3 Bxf3 7. Qxf3 c6 {Solid; you keep the extra pawn.} )
2... Qxd5 {Recapture with the queen; it's harder to hit than it looks.}
3. Nc3
( 3. Nf3 Bg4 {Pin and develop.} 4. Be2 Nc6 5. d4 O-O-O {Pressure on d4 from all sides.} )
( 3. d4 Nf6 4. Nf3 Bg4 5. Be2 e6 6. O-O Nc6 )
3... Qa5 {The main retreat: pins c3 and stays active.}
4. d4
( 4. Bc4 Nf6 5. d3 c6 {Secure d5 and give the queen a retreat.} 6. Bd2 Bf5 )
( 4. Nf3 Nf6 5. d4 c6 )
4... Nf6 {Develop and control e4.}
5. Nf3 c6 {Solid: a retreat for the queen and control of d5 and b5.}
6. Bc4 Bf5 {Bishop outside the pawn chain before ...e6.}
7. Bd2 e6
8. Qe2 Bb4 {Pin and develop.}
9. O-O-O Nbd7 {Finish development; castle short next.}
*`,
};
