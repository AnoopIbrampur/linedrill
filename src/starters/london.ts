import type { Starter } from "./types";

export const london: Starter = {
  id: "starter-london",
  name: "London System",
  side: "w",
  tags: ["1.d4", "system", "solid"],
  blurb: "One setup against almost everything: d4, Bf4, e3, c3, Nf3, Nbd2, Bd3.",
  pgn: `
1. d4 {Central pawn, protected by the queen.} d5
2. Bf4 {The London bishop goes out before e3 locks it in.} Nf6
( 2... c5 3. e3 {Support d4 and open the light-squared bishop.} Nc6 4. c3 {The London pyramid: d4 is now rock solid.} Nf6 5. Nd2 {Knight to d2 keeps c3 free and backs up e4.} )
3. e3 {Free the light-squared bishop.} e6
( 3... c5 4. c3 {Answer ...c5 with c3 every time.} Nc6 5. Nd2 Qb6 6. Qb3 {Offer the queen trade; b2 is covered.} )
( 3... Bf5 {Black copies your bishop move.} 4. c4 {When the c8 bishop leaves, b7 is weak: hit it with c4 and Qb3.} e6 5. Nc3 c6 6. Qb3 {Pressure on b7 makes Black commit.} )
4. Nf3 {Natural development.} c5
( 4... Bd6 5. Bg3 {Keep the bishop instead of allowing ...Bxf4.} O-O 6. Bd3 {Point the bishop at h7.} c5 7. c3 Nc6 8. Nbd2 {The full London setup is complete.} )
5. c3 {Solidify d4 against ...c5 pressure.} Nc6
6. Nbd2 {Knight supports e4 and keeps the c-pawn free.} Bd6
7. Bg3 {Avoid the bishop trade on f4.} O-O
8. Bd3 {Aim at h7; castle next, then think about Ne5 or e4.}
*

1. d4 Nf6 2. Bf4 {Same move, same plan, whatever Black does.} g6
( 2... e6 3. e3 c5 4. c3 {Pyramid again.} Nc6 5. Nd2 {Flexible: Ngf3, Bd3 and castle next.} )
3. e3 Bg7 4. Nf3 O-O 5. Be2 {Modest bishop against the King's Indian setup.} d6
6. h3 {Give the f4 bishop a retreat square on h2 and stop ...Nh5 ideas with ...Bg4.}
*`,
};
