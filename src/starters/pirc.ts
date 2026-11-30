import type { Starter } from "./types";

export const pirc: Starter = {
  id: "starter-pirc",
  name: "Pirc Defense",
  side: "b",
  tags: ["vs 1.e4", "hypermodern"],
  blurb: "...d6, ...Nf6 and ...g6: let White build a centre, then undermine it from the flanks.",
  pgn: `
1. e4 d6 {Flexible: no early target for White.}
2. d4
( 2. Nc3 Nf6 3. d4 g6 )
( 2. Nf3 Nf6 3. Nc3 g6 4. d4 Bg7 )
2... Nf6 {Hit e4.}
3. Nc3
( 3. Bd3 e5 {Strike the centre at once.} 4. c3 d5 5. dxe5 Nxe4 6. Nf3 Nc6 )
( 3. f3 e5 4. d5 Be7 5. c4 O-O {A King's Indian structure with White's f3 a bit slow.} )
( 3. Nd2 g6 4. Ngf3 Bg7 5. Bd3 O-O 6. O-O Nc6 {Pressure d4.} )
3... g6 {Fianchetto.}
4. f4
( 4. Be3 c6 {Against the 150 Attack: queenside play first.} 5. Qd2 b5 6. f3 Nbd7 7. Nge2 Bb7 )
( 4. Nf3 Bg7 5. Be2 O-O 6. O-O c6 7. a4 a5 {Stop a5 and secure b4 for a knight.} )
( 4. Bg5 Bg7 5. Qd2 h6 6. Bh4 g5 7. Bg3 Nh5 {Grab the bishop pair.} )
( 4. g3 Bg7 5. Bg2 O-O 6. Nge2 e5 7. O-O c6 )
( 4. Bc4 Bg7 5. Qe2 c6 6. Nf3 O-O )
4... Bg7 {The Austrian Attack: stay calm and finish development.}
5. Nf3 O-O
6. Bd3
( 6. Be2 c5 {Hit d4.} 7. dxc5 Qa5 8. O-O Qxc5+ 9. Kh1 )
( 6. e5 Nfd7 7. h4 c5 {Counter in the centre is the cure for a flank attack.} 8. h5 cxd4 9. Qxd4 Nc6 )
6... Na6 {Heads to c7 or b4, supporting ...c5.}
7. O-O c5
8. d5 Nc7 {Prepare ...b5 on the queenside.}
*`,
};
