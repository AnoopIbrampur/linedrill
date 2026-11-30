import type { Starter } from "./types";

export const dutch: Starter = {
  id: "starter-dutch",
  name: "Dutch Leningrad",
  side: "b",
  tags: ["vs 1.d4", "aggressive"],
  blurb: "1...f5 with a kingside fianchetto: fight for e4 and aim for ...e5 with kingside chances.",
  pgn: `
1. d4 f5 {Control e4 from the start and unbalance the game.}
2. g3
( 2. c4 Nf6 3. Nc3 g6 4. Nf3 Bg7 5. g3 O-O 6. Bg2 d6 7. O-O Qe8 )
( 2. Bg5 g6 {Let the bishop sit; it hits nothing.} 3. Nd2 Bg7 4. c3 Nf6 )
( 2. Nc3 Nf6 3. Bg5 d5 4. Bxf6 exf6 5. e3 c6 {Solid; the bishop pair compensates for the structure.} )
( 2. e4 {The Staunton Gambit.} 2... fxe4 3. Nc3 Nf6 4. Bg5 Nc6 5. d5 Ne5 6. Qd4 Nf7 {Hold the pawn and defend.} )
( 2. Nf3 Nf6 3. g3 g6 4. Bg2 Bg7 5. O-O O-O 6. c4 d6 )
( 2. Bf4 Nf6 3. e3 g6 4. Nf3 Bg7 5. Be2 O-O 6. O-O d6 )
2... Nf6
3. Bg2 g6 {The Leningrad fianchetto.}
4. Nf3 Bg7
5. O-O O-O
6. c4
( 6. b3 d6 7. Bb2 Qe8 {Prepare ...e5.} )
6... d6 {Support ...e5.}
7. Nc3 Qe8 {The Leningrad queen: supports ...e5 and can swing to h5 or f7.}
8. d5
( 8. Re1 Qf7 {Pressure on c4 and stop e4 for now.} 9. e4 fxe4 10. Nxe4 Nxe4 11. Rxe4 )
( 8. b3 Na6 {Knight toward c5 or b4.} 9. Ba3 c6 )
8... a5 {Grab space and secure c5 for the knight.}
*`,
};
