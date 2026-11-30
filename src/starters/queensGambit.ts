import type { Starter } from "./types";

export const queensGambit: Starter = {
  id: "starter-qg",
  name: "Queen's Gambit",
  side: "w",
  tags: ["1.d4", "classical"],
  blurb: "1.d4 and 2.c4: offer a wing pawn to pull Black's d-pawn away from the centre.",
  pgn: `
1. d4 {Central pawn, already protected by the queen.} d5
2. c4 {The gambit: if ...dxc4 you get e4 and the whole centre.} e6
( 2... dxc4 {Queen's Gambit Accepted.} 3. e4 {Take the full centre; the c4 pawn can be won back later.} e5
  ( 3... Nf6 4. e5 {Kick the knight.} Nd5 5. Bxc4 {Pawn regained with a space edge.} Nb6 6. Bb3 )
  ( 3... c5 4. d5 {Lock in space.} Nf6 5. Nc3 e6 6. Bxc4 )
  4. Nf3 {Develop with tempo on e5.} exd4 5. Bxc4 {Win back the pawn and aim at f7.} Nc6 6. O-O Be6 7. Bxe6 fxe6 8. Qb3 {Hit the weak e6 and b7.} )
( 2... c6 {The Slav.} 3. Nf3 Nf6 4. Nc3 dxc4
  ( 4... e6 {Semi-Slav.} 5. e3 {Solid: support d4 and free the bishop.} Nbd7 6. Qc2 Bd6 7. Bd3 )
  ( 4... a6 {Chebanenko.} 5. c5 {Grab queenside space and stop ...b5 ideas.} Bf5 6. Bf4 )
  5. a4 {Stop ...b5 holding the pawn.} Bf5 6. e3 e6 7. Bxc4 {Pawn back, easy development.} Bb4 8. O-O )
( 2... Nc6 {The Chigorin.} 3. Nf3 {Calm development.} Bg4 4. cxd5 Bxf3 5. gxf3 {Recapture toward the centre; you get the bishop pair.} Qxd5 6. e3 )
( 2... e5 {The Albin Countergambit.} 3. dxe5 {Take it.} d4 4. Nf3 Nc6 5. g3 {Fianchetto; the bishop will eye the long diagonal.} Bg4 6. Bg2 Qd7 7. O-O )
( 2... Bf5 {The Baltic Defence.} 3. cxd5 {Trade into a free bishop target.} Bxb1 4. Rxb1 Qxd5 5. e3 {Solid; you have the bishop pair.} )
3. Nc3 {Add pressure on d5.} Nf6
4. Bg5 {Pin the knight that defends d5.} Be7
( 4... Bb4 5. e3 h6 6. Bxf6 Qxf6 7. Nf3 {Develop; Black has the bishops but you have the centre.} )
( 4... Nbd7 {Cambridge Springs territory.} 5. e3 c6 6. Nf3 Qa5 7. Nd2 {Defuse the pin on c3 and guard the bishop.} )
5. e3 {Support d4 and open the light-squared bishop.} O-O
6. Nf3 Nbd7
( 6... h6 7. Bh4 b6 {The Tartakower.} 8. cxd5 {Release the tension on your terms.} Nxd5 9. Bxe7 Qxe7 10. Nxd5 exd5 11. Rc1 {Pressure the c-file against the hanging pawns.} )
7. Rc1 {Rook to the file that will open after ...dxc4.} c6
8. Bd3 {Develop; you win a tempo if Black takes on c4.} dxc4
9. Bxc4 Nd5 {Black wants to trade pieces.}
10. Bxe7 Qxe7
11. O-O {Castle; plan e4 or Ne4 to keep the space edge.}
*`,
};
