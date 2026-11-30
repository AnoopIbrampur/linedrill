import type { Starter } from "./types";

export const najdorf: Starter = {
  id: "starter-najdorf",
  name: "Sicilian Najdorf",
  side: "b",
  tags: ["vs 1.e4", "sharp"],
  blurb: "The fighting Sicilian: ...a6 keeps every option open and fights for the win.",
  pgn: `
1. e4 c5 {The Sicilian: fight for d4 from the side, unbalancing the game.}
2. Nf3
( 2. c3 {The Alapin.} 2... Nf6 {Attack e4 before White builds the d4 centre.} 3. e5 Nd5 4. d4 cxd4 5. Nf3 e6 6. cxd4 d6 {Break up the centre.} )
( 2. Nc3 {The Closed Sicilian.} 2... d6 3. f4 Nf6 4. Nf3 g6 {Fianchetto against White's kingside play.} )
( 2. d4 {Smith-Morra try.} 2... cxd4 3. c3 Nf6 {Decline the gambit; hit e4.} 4. e5 Nd5 )
2... d6 {Keep e5 under control and free the c8 bishop.}
3. d4
( 3. Bb5+ {The Moscow.} 3... Bd7 {Block and trade the bishop.} 4. Bxd7+ Qxd7 5. c4 Nc6 {Fight for d4.} )
3... cxd4 {Trade a wing pawn for a centre pawn.}
4. Nxd4 Nf6 {Hit e4 so White must defend it.}
5. Nc3 a6 {The Najdorf: control b5 and prepare ...e5 or ...e6.}
6. Be3 {English Attack.}
( 6. Bg5 e6 {Solid against the pin.} 7. f4 Be7 8. Qf3 Qc7 9. O-O-O Nbd7 {Flexible: ...b5 and ...Bb7 next.} )
( 6. Be2 e5 {Gain space with tempo.} 7. Nb3 Be7 8. O-O O-O )
( 6. Bc4 e6 {Blunt the bishop.} 7. Bb3 b5 8. O-O Be7 9. Qf3 Qc7 )
( 6. f3 e5 7. Nb3 Be6 8. Be3 Nbd7 )
( 6. h3 e5 7. Nde2 h5 {Stop g4.} 8. g3 b5 )
( 6. g3 e5 7. Nde2 Be7 8. Bg2 O-O )
( 6. a4 e5 7. Nf3 Be7 8. Bc4 O-O )
6... e5 {Kick the knight and claim the d4 square.}
7. Nb3 Be6 {Develop and control d5.}
8. f3 Be7
9. Qd2 O-O {Castle short; counterplay comes on the queenside.}
10. O-O-O Nbd7 {Prepare ...b5 and a race on opposite wings.}
*`,
};
