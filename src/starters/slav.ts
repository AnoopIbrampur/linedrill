import type { Starter } from "./types";

export const slav: Starter = {
  id: "starter-slav",
  name: "Slav Defense",
  side: "b",
  tags: ["vs 1.d4", "solid"],
  blurb: "...c6 holds d5 without locking in the c8 bishop, which comes to f5.",
  pgn: `
1. d4 d5
2. c4
( 2. Nf3 Nf6 3. c4 c6 {Back into the Slav.} 4. Nc3 dxc4 )
( 2. Bf4 Nf6 3. e3 Bf5 {Mirror the London bishop.} 4. c4 e6 5. Nc3 Bb4 )
2... c6 {Support d5 and keep the light-squared bishop free.}
3. Nf3
( 3. Nc3 Nf6 4. e3 a6 {Prepare ...b5.} 5. Nf3 b5 )
( 3. cxd5 cxd5 4. Nc3 Nf6 5. Bf4 Nc6 6. e3 Bf5 {Symmetry; keep your pieces active.} )
( 3. e3 Nf6 4. Nf3 Bf5 {Bishop out before ...e6.} )
3... Nf6
4. Nc3
( 4. e3 Bf5 5. Nc3 e6 6. Nh4 Bg6 {Keep the bishop.} 7. Nxg6 hxg6 {The open h-file is useful for you.} )
( 4. Qc2 dxc4 5. Qxc4 Bf5 6. g3 e6 )
( 4. cxd5 cxd5 5. Nc3 Nc6 6. Bf4 Bf5 7. e3 e6 )
4... dxc4 {Take the pawn; White must spend time winning it back.}
5. a4
( 5. e3 b5 {Hold the pawn.} 6. a4 b4 7. Na2 e6 8. Bxc4 Be7 )
( 5. e4 b5 6. e5 Nd5 7. a4 e6 )
5... Bf5 {The bishop gets out before ...e6.}
6. e3 e6
7. Bxc4 Bb4 {Pin the knight; hold back e4.}
8. O-O Nbd7
9. Qe2 O-O {Solid and equal.}
*`,
};
