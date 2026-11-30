import type { Starter } from "./types";

export const italian: Starter = {
  id: "starter-italian",
  name: "Italian Game",
  side: "w",
  tags: ["1.e4", "classical", "solid"],
  blurb: "Quiet, classical setup against 1...e5. Slow build with c3 and d3, then a central break.",
  pgn: `
1. e4 {Claim the centre and open lines for the bishop and queen.} e5
2. Nf3 {Develop with tempo: the e5 pawn is attacked.} Nc6
( 2... d6 {The Philidor: solid, but cedes space.} 3. d4 {Grab the centre while Black is cramped.} exd4
  4. Nxd4 {Centralised knight, free development.} Nf6
  5. Nc3 {Defend e4 with a piece.} Be7
  6. Be2 {Simple development; castle next.} )
( 2... Nf6 {The Petroff: Black mirrors you.} 3. Nxe5 {Take the pawn; Black must not copy with ...Nxe4 at once.} d6
  4. Nf3 {Retreat; the knight has done its job.} Nxe4
  5. d4 {Kick-start the centre before Black consolidates.} d5
  6. Bd3 {Challenge the e4 knight and prepare to castle.} )
3. Bc4 {The Italian bishop eyes f7, the weakest square in Black's camp.} Bc5
( 3... Nf6 {The Two Knights: Black counterattacks e4.} 4. d3 {Calm protection of e4; avoids the sharp 4.Ng5 theory.} Be7
  ( 4... Bc5 5. c3 {Back to the main Italian structure.} )
  5. O-O {King to safety.} O-O
  6. Re1 {Over-protect e4 and prepare to expand.} d6
  7. c3 {Same plan as always: c3, then d4 when ready.} )
( 3... Be7 {The Hungarian: solid but passive.} 4. d4 {Against a passive setup, take the centre at once.} exd4
  5. Nxd4 {Recapture with a piece; you have more space.} Nf6
  6. Nc3 {Develop and protect e4.} O-O
  7. O-O {Lead in development, easy play.} )
( 3... d6 4. c3 {Same structure: c3 and d3, no need to rush.} Nf6
  5. d3 Be7 6. O-O O-O 7. Re1 {Standard setup, now look for d4 or Nbd2-f1-g3.} )
4. c3 {Prepares d4 one day and gives the bishop a retreat on c2.} Nf6
5. d3 {The slow Giuoco Pianissimo: keep e4 solid, no early commitments.} d6
( 5... a6 6. O-O {King safe first.} d6 7. a4 {Gain queenside space and stop ...b5 from hitting the bishop.} )
6. O-O {Castle before the centre opens.} O-O
7. Re1 {Rook behind the e-pawn backs up a future d4.} a6
8. Bb3 {Step out of the way of ...b5 and ...Na5 in advance.}
*`,
};
