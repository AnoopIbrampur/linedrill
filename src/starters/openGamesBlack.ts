import type { Starter } from "./types";

export const openGamesBlack: Starter = {
  id: "starter-e5-black",
  name: "1...e5 Open Games",
  side: "b",
  tags: ["vs 1.e4", "classical"],
  blurb: "Answer 1.e4 with 1...e5: the Closed Ruy Lopez, the Italian, the Scotch and the sidelines.",
  pgn: `
1. e4 e5 {Claim your share of the centre.}
2. Nf3
( 2. Nc3 {Vienna.} 2... Nf6 3. f4
  ( 3. Bc4 Nxe4 {Take the centre pawn.} 4. Qh5 Nd6 5. Bb3 Nc6 6. Nb5 g6 7. Qf3 f5 8. Qd5 Qe7 {Defend everything; you're a pawn up.} )
  ( 3. g3 d5 4. exd5 Nxd5 5. Bg2 Nxc3 6. bxc3 Bd6 )
  3... d5 {Strike back in the centre.} 4. fxe5 Nxe4 5. Nf3 Be7 )
( 2. f4 {King's Gambit.} 2... d5 {The Falkbeer: counter in the centre.} 3. exd5
  ( 3. Nf3 dxe4 4. Nxe5 Bd6 )
  3... exf4 4. Nf3 Nf6 )
( 2. Bc4 Nf6 3. d3 c6 {Prepare ...d5.} 4. Nf3 d5 5. Bb3 Bd6 )
( 2. d4 exd4 3. Qxd4 Nc6 {Gain a tempo on the queen.} 4. Qe3 Nf6 5. Nc3 Bb4 6. Bd2 O-O 7. O-O-O Re8 {Pressure on e4.} )
2... Nc6 {Defend e5 and develop.}
3. Bb5
( 3. Bc4 Bc5 {The Giuoco Piano.} 4. c3
  ( 4. b4 {Evans Gambit.} 4... Bxb4 5. c3 Ba5 6. d4 exd4 7. O-O Nge7 {Return material later if needed; develop.} )
  ( 4. O-O Nf6 5. d3 d6 6. c3 O-O )
  ( 4. d3 Nf6 5. c3 d6 )
  4... Nf6 5. d3
  ( 5. d4 exd4 6. e5 d5 {Counter-strike in the centre.} 7. Bb5 Ne4 8. cxd4 Bb4+ )
  5... d6 6. O-O O-O 7. Re1 a6 8. Bb3 Ba7 {Keep the bishop on the a7-g1 diagonal.} )
( 3. d4 {Scotch.} 3... exd4 4. Nxd4
  ( 4. Bc4 Nf6 5. e5 d5 6. Bb5 Ne4 7. Nxd4 Bd7 )
  ( 4. c3 d5 {Decline the Göring by returning the pawn actively.} 5. exd5 Qxd5 6. cxd4 Bg4 )
  4... Nf6 5. Nxc6 bxc6 6. e5 Qe7 {Pin the pawn.} 7. Qe2 Nd5 8. c4 Nb6 )
( 3. Nc3 Nf6 {Four Knights.} 4. Bb5
  ( 4. d4 exd4 5. Nxd4 Bb4 6. Nxc6 bxc6 7. Bd3 d5 )
  4... Bb4 {Symmetrical and solid.} 5. O-O O-O 6. d3 d6 )
3... a6 {The Morphy Defence: put the question to the bishop.}
4. Ba4
( 4. Bxc6 {Exchange variation.} 4... dxc6 {Recapture toward the centre; you get the bishop pair.} 5. O-O f6 6. d4 exd4 7. Nxd4 c5 )
4... Nf6 {Counterattack e4.}
5. O-O
( 5. d3 d6 6. c3 g6 {Fianchetto against the slow setup.} )
5... Be7 {Closed Spanish.}
6. Re1
( 6. d3 b5 7. Bb3 d6 8. a4 Bd7 )
6... b5 {Kick the bishop.}
7. Bb3 d6
8. c3 O-O
9. h3 Bb7 {Pressure on e4.}
10. d4 Re8 {Hold e5 and reinforce e4 pressure; ...Bf8 next.}
*`,
};
