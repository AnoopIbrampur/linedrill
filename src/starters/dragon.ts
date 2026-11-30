import type { Starter } from "./types";

export const dragon: Starter = {
  id: "starter-dragon",
  name: "Sicilian Dragon",
  side: "b",
  tags: ["vs 1.e4", "sharp", "fianchetto"],
  blurb: "...g6 and ...Bg7 down the long diagonal, the c-file for the rooks, and races where every tempo matters.",
  pgn: `
1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 g6 {The Dragon.}
6. Be3
( 6. Be2 {Classical.} 6... Bg7 7. O-O O-O 8. Be3 Nc6 9. Nb3 Be6 {Develop and aim ...d5 or ...Na5–c4.} )
( 6. f3 Bg7 7. Be3 O-O 8. Qd2 Nc6 9. Bc4 Bd7 )
6... Bg7 7. f3 {The Yugoslav Attack: Qd2, O-O-O, h4–h5.} O-O 8. Qd2 Nc6
9. Bc4
( 9. O-O-O d5 {Strike in the centre while White's king is still settling.} 10. exd5 Nxd5 11. Nxc6 bxc6 12. Bd4 Bxd4 13. Qxd4 Qb6 {Trade queens or open the b-file.} )
( 9. g4 Nxd4 10. Bxd4 Be6 {Develop with tempo and prepare ...Qa5 and ...Rfc8.} )
9... Bd7 10. O-O-O Rc8 11. Bb3 Ne5 12. Kb1 Nc4 13. Bxc4 Rxc4 {The c-file pressure starts now; ...Qa5 and ...Rfc8 follow.}
*

1. e4 c5 2. Nf3 d6 3. Bb5+ Bd7 4. Bxd7+ Qxd7 5. c4 Nc6 6. Nc3 g6 {Dragon set-up against the Moscow.}
*

1. e4 c5 2. c3 Nf6 3. e5 Nd5 4. d4 cxd4 5. Nf3 Nc6 6. cxd4 d6 {Hit the e5 pawn before White consolidates.}
*

1. e4 c5 2. Nc3 Nc6 3. g3 g6 4. Bg2 Bg7 5. d3 d6 {Closed Sicilian: ...e5 or ...Rb8 and ...b5 next.}
*

1. e4 c5 2. d4 cxd4 3. c3 Nf6 4. e5 Nd5 5. cxd4 d6 6. Nf3 Nc6 {Decline the Morra with a comfortable game.}
*`,
};
