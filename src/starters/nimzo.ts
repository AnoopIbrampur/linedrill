import type { Starter } from "./types";

export const nimzo: Starter = {
  id: "starter-nimzo",
  name: "Nimzo-Indian & Queen's Indian",
  side: "b",
  tags: ["vs 1.d4", "solid", "positional"],
  blurb: "...e6 and ...Bb4 pin the c3 knight to fight for e4. Queen's Indian if White avoids Nc3.",
  pgn: `
1. d4 Nf6
2. c4
( 2. Nf3 e6 3. Bg5 h6 {Ask the bishop.} 4. Bxf6 Qxf6 {The bishop pair is yours.} )
( 2. Bf4 e6 3. e3 c5 {Hit d4 before White's setup is complete.} 4. c3 Nc6 )
( 2. Bg5 e6 3. e4 h6 4. Bxf6 Qxf6 )
2... e6 {Prepare ...Bb4 or ...d5.}
3. Nc3
( 3. Nf3 b6 {The Queen's Indian: fight for e4 with the bishop.}
  4. g3
  ( 4. a3 Bb7 5. Nc3 d5 6. cxd5 Nxd5 )
  ( 4. e3 Bb7 5. Bd3 d5 6. O-O Bd6 )
  4... Ba6 {Hit c4 so White must spend a move.} 5. b3 Bb4+ 6. Bd2 Be7 7. Bg2 c6 8. Bc3 d5 )
( 3. g3 d5 4. Bg2 Be7 5. Nf3 O-O 6. O-O dxc4 {Take the Catalan pawn.} )
3... Bb4 {The Nimzo: pin the knight and fight for e4.}
4. e3 {The Rubinstein.}
( 4. Qc2 {The Classical.} 4... O-O 5. a3 Bxc3+ 6. Qxc3 d5 7. Nf3 dxc4 8. Qxc4 b6 9. Bf4 Ba6 {Gain a tempo on the queen.} )
( 4. f3 d5 5. a3 Be7 6. e4 dxe4 7. fxe4 e5 {Strike the big centre.} 8. d5 Bc5 )
( 4. a3 {The Sämisch.} 4... Bxc3+ 5. bxc3 c5 6. f3 d5 7. cxd5 Nxd5 8. dxc5 Qa5 9. e4 Ne7 {Target the doubled c-pawns.} )
( 4. Bg5 h6 5. Bh4 c5 6. d5 d6 7. e3 exd5 8. cxd5 Nbd7 )
( 4. Nf3 c5 5. g3 cxd4 6. Nxd4 O-O 7. Bg2 d5 8. cxd5 Nxd5 )
( 4. g3 O-O 5. Bg2 d5 6. Nf3 dxc4 7. O-O Nc6 )
4... O-O {Castle first, decide on the centre later.}
5. Bd3 d5 {Take your share of the centre.}
6. Nf3 c5 {Hit d4.}
7. O-O dxc4
8. Bxc4 Nc6 {Pressure d4 again.}
9. a3 Ba5 {Keep the pin.}
*`,
};
