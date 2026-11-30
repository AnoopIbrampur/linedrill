import type { Starter } from "./types";

export const kia: Starter = {
  id: "starter-kia",
  name: "King's Indian Attack",
  side: "w",
  tags: ["1.Nf3", "system", "kingside attack"],
  blurb: "Nf3, g3, Bg2, O-O, d3, Nbd2, e4: one setup, then a kingside pawn storm with e5, h4 and Nf1–h2.",
  pgn: `
1. Nf3 d5 2. g3 Nf6
( 2... c6 3. Bg2 Bg4 4. O-O Nd7 5. d3 e5 6. Nbd2 Ngf6 7. e4 {Same set-up, same e4 break.} )
( 2... g6 3. Bg2 Bg7 4. O-O e5 5. d3 Ne7 6. e4 O-O 7. Nbd2 )
3. Bg2 c5
( 3... e6 4. O-O Be7 5. d3 O-O 6. Nbd2 c5 7. e4 Nc6 8. Re1 {Classic KIA: e5 next, then Nf1, h4 and a kingside push.} )
( 3... Bf5 4. O-O e6 5. d3 h6 6. Nbd2 Be7 7. b3 {Against the London-style bishop, go for e4 after Bb2 and Re1.} )
( 3... g6 4. O-O Bg7 5. d3 O-O 6. Nbd2 c5 7. e4 )
4. O-O Nc6 5. d3 e6 6. Nbd2 Be7 7. e4 O-O 8. Re1 {Push e5, gain space, and swing pieces to the kingside.}
*

1. Nf3 Nf6 2. g3 g6 3. Bg2 Bg7 4. O-O O-O 5. d3 d6 6. e4 c5 7. Nc3 {Mirror-image King's Indian with an extra tempo.}
*

1. Nf3 c5 2. g3 Nc6 3. Bg2 g6 4. O-O Bg7 5. d3 e6 6. e4 Nge7 7. Re1 d6 8. c3 {Prepare d4 to fight for the centre.}
*`,
};
