import type { Starter } from "./types";

export const scotch: Starter = {
  id: "starter-scotch",
  name: "Scotch Game",
  side: "w",
  tags: ["1.e4", "open"],
  blurb: "3.d4 opens the centre at once: clear plans, quick development, few long forcing lines.",
  pgn: `
1. e4 e5
2. Nf3 Nc6
3. d4 {The Scotch: open the centre immediately.} exd4
4. Nxd4 {Centralised knight; you have more space.} Nf6
( 4... Bc5 5. Nxc6 {Trade before Black builds pressure on d4.} Qf6 6. Qd2 {Guard f2 and keep the queen flexible.} dxc6 7. Nc3 Be6 8. Na4 {Chase the strong bishop.} )
( 4... Qh4 {Sharp but risky.} 5. Nb5 {Counterattack c7.} Bb4+ 6. Bd2 Qxe4+ 7. Be2 {Development and threats against c7 make up the pawn.} Kd8 8. O-O )
( 4... Nxd4 5. Qxd4 {Centralised queen, no way to kick it with tempo.} Ne7 6. Bc4 Ng6 7. O-O )
( 4... g6 5. Nc3 Bg7 6. Be3 Nf6 7. Nxc6 bxc6 8. e5 {Kick the knight; your space grows.} )
5. Nxc6 {The Mieses: double Black's pawns.} bxc6
6. e5 {Gain space with tempo.} Qe7
( 6... Ne4 7. Bd3 {Challenge the knight and develop.} )
( 6... Nd5 7. c4 {Kick the knight from the centre.} Bb4+ 8. Bd2 )
7. Qe2 {Pin the knight in front of the queen and hold e5.} Nd5
8. c4 {Kick the knight off its outpost.} Ba6
( 8... Nb6 9. Nd2 {Develop toward b3 or f3.} )
9. b3 {Hold c4 so the bishop on a6 bites on granite.}
*`,
};
