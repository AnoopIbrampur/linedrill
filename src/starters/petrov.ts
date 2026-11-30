import type { Starter } from "./types";

export const petrov: Starter = {
  id: "starter-petrov",
  name: "Petrov Defence",
  side: "b",
  tags: ["vs 1.e4", "solid", "symmetrical"],
  blurb: "1...e5 2...Nf6: counterattack e4 instead of defending e5. Rock-solid and hard to crack.",
  pgn: `
1. e4 e5 2. Nf3 Nf6 {The Petrov: hit e4 back.}
3. Nxe5
( 3. d4 Nxe4 4. Bd3 d5 5. Nxe5 Nd7 6. Nxd7 Bxd7 7. O-O Bd6 {Mirror development; the e4 knight is well placed.} )
( 3. Nc3 Nc6 {Transpose to the Four Knights.} 4. Bb5 Nd4 {Rubinstein: active and well tested.} 5. Ba4 Bc5 6. Nxe5 O-O 7. Nd3 Bb6 )
( 3. Bc4 Nxe4 4. Nc3 Nxc3 5. dxc3 f6 {Defend e5 and keep the extra pawn; castle by hand later.} )
3... d6 {Never 3...Nxe4? 4.Qe2 and Black is in trouble.}
4. Nf3
( 4. Nxf7 {The Cochrane Gambit.} 4... Kxf7 5. Nc3 c5 {Stop d4 and keep the extra piece.} )
4... Nxe4 5. d4
( 5. Nc3 Nxc3 6. dxc3 Be7 7. Be3 Nc6 8. Qd2 Be6 9. O-O-O Qd7 {Opposite castling is possible, but Black is solid.} )
5... d5 6. Bd3 Nc6 7. O-O Be7 8. c4 Nb4 9. Be2 O-O 10. Nc3 Bf5 11. a3 Nxc3 12. bxc3 Nc6 {The main line: solid and equal.}
*

1. e4 e5 2. d4 exd4 3. Qxd4 Nc6 4. Qe3 Nf6 5. Nc3 Bb4 6. Bd2 O-O 7. O-O-O Re8 {Pressure on e4 with tempo.}
*

1. e4 e5 2. Nc3 Nf6 3. f4 d5 4. fxe5 Nxe4 5. Nf3 Be7 {Vienna Gambit: the e4 knight is a monster.}
*

1. e4 e5 2. Bc4 Nf6 3. d3 c6 4. Nf3 d5 5. Bb3 Bd6 {Take the centre.}
*`,
};
