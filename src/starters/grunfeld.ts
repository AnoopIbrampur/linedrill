import type { Starter } from "./types";

export const grunfeld: Starter = {
  id: "starter-grunfeld",
  name: "Grünfeld Defense",
  side: "b",
  tags: ["vs 1.d4", "dynamic", "fianchetto"],
  blurb: "Let White build a big centre, then blast it with ...c5, ...Bg7 and piece pressure on d4.",
  pgn: `
1. d4 Nf6 2. c4 g6 3. Nc3 d5 {The Grünfeld: strike the centre before White plays e4.}
4. cxd5
( 4. Nf3 Bg7 5. Qb3 {The Russian System.} 5... dxc4 6. Qxc4 O-O 7. e4 a6 {Hungarian set-up: ...b5 and ...Bb7 hit the centre.} )
( 4. Bf4 Bg7 5. e3 c5 {Counter at once.} 6. dxc5 Qa5 7. Rc1 dxc4 8. Bxc4 O-O {Black regains the pawn with easy play.} )
( 4. Bg5 Ne4 {Question the bishop right away.} 5. Bh4 Nxc3 6. bxc3 dxc4 7. e3 Be6 {Hold the extra pawn while White proves the compensation.} )
( 4. e3 Bg7 5. Nf3 O-O 6. Be2 c5 {Quiet systems get answered with the standard ...c5 break.} )
4... Nxd5 5. e4 Nxc3 6. bxc3 Bg7 {The Exchange Variation: White has the centre, Black aims everything at it.}
7. Nf3
( 7. Bc4 c5 8. Ne2 Nc6 9. Be3 O-O 10. O-O Bg4 {Pin, then ...Na5 to hit the c4 bishop.} 11. f3 Na5 )
( 7. Be3 c5 8. Qd2 cxd4 9. cxd4 Nc6 10. Rd1 O-O {Pressure on d4 from c6, g7 and the queen.} )
7... c5 8. Rb1 {The modern main line.} O-O 9. Be2 cxd4 10. cxd4 Qa5+ 11. Bd2 Qxa2 {Take the pawn; White gets activity for it.} 12. O-O Bg4
*

1. d4 Nf6 2. c4 g6 3. Nf3 Bg7 4. g3 d5 {Fianchetto Grünfeld.} 5. cxd5 Nxd5 6. Bg2 O-O 7. O-O Nb6 {Keep the queenside under watch and hit d4 with ...Nc6.}
*

1. d4 Nf6 2. c4 g6 3. f3 d5 4. cxd5 Nxd5 5. e4 Nb6 6. Nc3 Bg7 7. Be3 O-O {Next ...Nc6 and ...f5 or ...e5 against the centre.}
*

1. d4 Nf6 2. c4 g6 3. g3 d5 4. cxd5 Nxd5 5. Bg2 Bg7 6. Nf3 O-O 7. O-O Nb6
*`,
};
