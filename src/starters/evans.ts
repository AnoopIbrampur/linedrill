import type { Starter } from "./types";

export const evans: Starter = {
  id: "starter-evans",
  name: "Evans Gambit",
  side: "w",
  tags: ["1.e4", "gambit", "aggressive"],
  blurb: "A souped-up Italian: 4.b4 sacrifices a pawn to gain c3 and d4 with tempo.",
  pgn: `
1. e4 e5
2. Nf3 Nc6
3. Bc4 Bc5
( 3... Nf6 4. d3 {Calm protection of e4.} Be7 5. O-O O-O 6. Re1 )
4. b4 {The Evans: deflect the bishop, then play c3 and d4 with tempo.} Bxb4
( 4... Bb6 {Declined.} 5. a4 {Threaten a5 to trap the bishop.} a6 6. Nc3 d6 7. Nd5 {Hit the b6 bishop from the outpost.} )
5. c3 {Gain time on the bishop and prepare d4.} Ba5
( 5... Be7 6. d4 Na5 7. Be2 {Keep the bishop from being traded.} exd4 8. Qxd4 {Centralised queen and a lead in development.} )
( 5... Bc5 6. d4 exd4 7. cxd4 Bb4+ 8. Bd2 {Big centre for the pawn.} )
6. d4 {Open the centre while Black's king is still home.} d6
( 6... exd4 7. O-O {Development first.} Nge7 8. cxd4 d5 9. exd5 Nxd5 10. Ba3 {Stop Black from castling.} )
7. Qb3 {Hit f7 and b7 at once.} Qd7
8. dxe5 {Open lines.} Bb6
9. Nbd2 {Develop toward c4 or e4.}
*`,
};
