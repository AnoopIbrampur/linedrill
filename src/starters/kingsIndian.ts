import type { Starter } from "./types";

export const kingsIndian: Starter = {
  id: "starter-kid",
  name: "King's Indian Defense",
  side: "b",
  tags: ["vs 1.d4", "sharp", "counterattack"],
  blurb: "Let White take the centre, then hit it with ...e5 and storm the kingside.",
  pgn: `
1. d4 Nf6 {Flexible: control e4 without committing a pawn.}
2. c4
( 2. Nf3 g6 3. g3 Bg7 4. Bg2 O-O 5. O-O d6 {Same KID setup.} )
( 2. Bg5 {The Trompowsky.} 2... Ne4 {Hit the bishop.} 3. Bf4 c5 4. f3 Qa5+ 5. c3 Nf6 6. d5 Qb6 {Pressure on b2.} )
( 2. Bf4 {London.} 2... g6 3. e3 Bg7 4. Nf3 O-O 5. Be2 d6 6. h3 c5 {Hit d4.} )
2... g6 {Fianchetto: the g7 bishop is the soul of the KID.}
3. Nc3
( 3. Nf3 Bg7 4. g3 O-O 5. Bg2 d6 6. O-O Nbd7 7. Nc3 e5 8. e4 c6 {Classical fianchetto structure.} )
3... Bg7
4. e4 d6 {Hold e5 and prepare ...e5.}
5. Nf3
( 5. f3 {The Sämisch.} 5... O-O 6. Be3 e5 7. Nge2 c6 8. Qd2 Nbd7 9. O-O-O a6 {Race on the queenside with ...b5.} )
( 5. f4 {Four Pawns Attack.} 5... O-O 6. Nf3 c5 {Strike the overextended centre.} 7. d5 e6 8. Be2 exd5 9. cxd5 Re8 {Pressure on e4.} )
( 5. h3 O-O 6. Bg5 c5 7. d5 e6 8. Bd3 exd5 9. exd5 Re8 )
( 5. Be2 O-O 6. Bg5 {Averbakh.} 6... c5 7. d5 h6 8. Be3 e6 )
5... O-O {Castle; the king is safe behind the fianchetto.}
6. Be2 e5 {The KID break: challenge d4.}
7. O-O
( 7. d5 a5 {Stop b4 before it starts.} 8. Bg5 h6 9. Bh4 Na6 {The knight heads for c5.} )
( 7. dxe5 dxe5 8. Qxd8 Rxd8 9. Bg5 Re8 {Equal endgame; ...c6 and ...Na6 next.} )
( 7. Be3 Ng4 {Hit the bishop.} 8. Bg5 f6 9. Bh4 g5 10. Bg3 Nh6 )
7... Nc6 {Pressure d4.}
8. d5 Ne7 {Reroute the knight to the kingside.}
9. Ne1
( 9. Nd2 a5 10. a3 Nd7 11. Rb1 f5 {Kingside break.} )
( 9. b4 {Bayonet.} 9... Nh5 {Prepare ...f5 and ...Nf4.} 10. Re1 f5 )
9... Nd7 {Clear the f-pawn.}
10. Be3 f5 {The kingside storm begins.}
11. f3 f4 {Gain space and lock out the e3 bishop.}
12. Bf2 g5 {Pawns roll toward White's king.}
*`,
};
