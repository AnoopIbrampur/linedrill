import type { Starter } from "./types";

export const french: Starter = {
  id: "starter-french",
  name: "French Defense",
  side: "b",
  tags: ["vs 1.e4", "solid", "counterattack"],
  blurb: "1...e6 and ...d5: a rock-solid pawn chain, then strike at White's centre with ...c5.",
  pgn: `
1. e4 e6 {Prepare ...d5 with a pawn behind it.}
2. d4
( 2. d3 {King's Indian Attack.} 2... d5 3. Nd2 Nf6 4. Ngf3 c5 {Take queenside space.} 5. g3 Nc6 6. Bg2 Be7 7. O-O O-O )
( 2. Nf3 d5 3. Nc3 Nf6 4. e5 Nfd7 5. d4 c5 {Hit the chain at its base.} )
2... d5 {Challenge e4.}
3. Nc3
( 3. Nd2 {The Tarrasch.} 3... c5 {Strike the centre straight away.} 4. exd5 Qxd5 {Recapture with the queen to avoid an isolated pawn.} 5. Ngf3 cxd4 6. Bc4 Qd6 7. O-O Nf6 8. Nb3 Nc6 9. Nbxd4 Nxd4 10. Nxd4 a6 {Stop Nb5 and keep it solid.} )
( 3. e5 {The Advance.} 3... c5 {Attack the base of the chain.} 4. c3 Nc6 5. Nf3 Qb6 {Pile up on d4.}
  6. a3 c4 {Lock the queenside and aim for ...Na5-b3.} 7. Nbd2 Na5 )
( 3. exd5 {The Exchange.} 3... exd5 {Symmetrical but full of life.} 4. Bd3 Nc6 5. c3 Bd6 6. Nf3 Nge7 7. O-O Bg4 )
3... Bb4 {The Winawer: pin the knight and pressure e4.}
4. e5
( 4. a3 Bxc3+ 5. bxc3 dxe4 {Grab the pawn.} 6. Qg4 Nf6 7. Qxg7 Rg8 8. Qh6 )
( 4. Bd2 dxe4 5. Qg4 Nf6 6. Qxg7 Rg8 7. Qh6 )
( 4. exd5 exd5 5. Bd3 Nc6 6. a3 Bxc3+ 7. bxc3 Nge7 )
4... c5 {Hit d4 at once.}
5. a3 Bxc3+ {Give the bishop for a weakened queenside.}
6. bxc3 Ne7 {Keep f6 free and support ...Nf5 or ...Nbc6.}
7. Qg4
( 7. Nf3 b6 {Trade off the bad light-squared bishop via a6.} )
7... Qc7 {The poisoned pawn: counterattack c3 and e5 instead of defending g7.}
8. Qxg7 Rg8
9. Qxh7 cxd4 {Central counterplay for the kingside pawns.}
*`,
};
