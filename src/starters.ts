// Starter repertoires. Lines are standard opening theory; notes are written for this app.
import type { Side } from "./tree";

export interface Starter {
  id: string;
  name: string;
  side: Side;
  blurb: string;
  pgn: string;
}

export const STARTERS: Starter[] = [
  {
    id: "starter-italian",
    name: "Italian Game",
    side: "w",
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
  },
  {
    id: "starter-london",
    name: "London System",
    side: "w",
    blurb: "One setup against almost everything: d4, Bf4, e3, c3, Nf3, Nbd2, Bd3.",
    pgn: `
1. d4 {Central pawn, protected by the queen.} d5
2. Bf4 {The London bishop goes out before e3 locks it in.} Nf6
( 2... c5 3. e3 {Support d4 and open the light-squared bishop.} Nc6 4. c3 {The London pyramid: d4 is now rock solid.} Nf6 5. Nd2 {Knight to d2 keeps c3 free and backs up e4.} )
3. e3 {Free the light-squared bishop.} e6
( 3... c5 4. c3 {Answer ...c5 with c3 every time.} Nc6 5. Nd2 Qb6 6. Qb3 {Offer the queen trade; b2 is covered.} )
( 3... Bf5 {Black copies your bishop move.} 4. c4 {When the c8 bishop leaves, b7 is weak: hit it with c4 and Qb3.} e6 5. Nc3 c6 6. Qb3 {Pressure on b7 makes Black commit.} )
4. Nf3 {Natural development.} c5
( 4... Bd6 5. Bg3 {Keep the bishop instead of allowing ...Bxf4.} O-O 6. Bd3 {Point the bishop at h7.} c5 7. c3 Nc6 8. Nbd2 {The full London setup is complete.} )
5. c3 {Solidify d4 against ...c5 pressure.} Nc6
6. Nbd2 {Knight supports e4 and keeps the c-pawn free.} Bd6
7. Bg3 {Avoid the bishop trade on f4.} O-O
8. Bd3 {Aim at h7; castle next, then think about Ne5 or e4.}
*

1. d4 Nf6 2. Bf4 {Same move, same plan, whatever Black does.} g6
( 2... e6 3. e3 c5 4. c3 {Pyramid again.} Nc6 5. Nd2 {Flexible: Ngf3, Bd3 and castle next.} )
3. e3 Bg7 4. Nf3 O-O 5. Be2 {Modest bishop against the King's Indian setup.} d6
6. h3 {Give the f4 bishop a retreat square on h2 and stop ...Nh5 ideas with ...Bg4.}
*`,
  },
  {
    id: "starter-caro",
    name: "Caro-Kann Defense",
    side: "b",
    blurb: "Solid answer to 1.e4: ...c6 and ...d5, with a free light-squared bishop.",
    pgn: `
1. e4 c6 {Prepare ...d5 while keeping the c8 bishop free.}
2. d4 d5 {Challenge e4 right away.}
3. Nc3
( 3. e5 {The Advance.} 3... Bf5 {Develop the bishop outside the pawn chain before ...e6.}
  4. Nf3
  ( 4. Nc3 e6 5. g4 {White chases the bishop.} Bg6 6. Nge2 c5 {Strike back at the centre; the pawns on the kingside can become targets.} )
  4... e6 {Now ...e6 is fine; the bishop is already out.}
  5. Be2 c5 {Hit White's chain at its base.} 6. Be3 cxd4 7. Nxd4 Ne7 {Knight heads for c6 or g6.} )
( 3. exd5 {The Exchange.} 3... cxd5 {Recapture with the c-pawn for a balanced centre.}
  4. Bd3
  ( 4. c4 {The Panov: White accepts an isolated pawn for activity.} Nf6 5. Nc3 e6 6. Nf3 Be7 {Solid development; target the d4 pawn later.} )
  4... Nc6 {Pressure on d4.}
  5. c3 Nf6 6. Bf4 Bg4 {Develop the bishop actively before ...e6.} 7. Qb3 Qd7 {Defend b7 without loosening anything.} )
( 3. Nd2 dxe4 4. Nxe4 Bf5 {Same plan as 3.Nc3.} 5. Ng3 Bg6 )
( 3. f3 {The Fantasy variation.} 3... e6 {Keep the centre closed and solid.} 4. Nc3 Bb4 {Pin the knight and pressure e4.} )
3... dxe4 {Take on e4; the bishop will develop with tempo.}
4. Nxe4 Bf5 {The classical move: develop with tempo on the knight.}
5. Ng3 Bg6 {Retreat, keeping the bishop on the b1-h7 diagonal.}
6. h4 h6 {Make a hole for the bishop so h5 doesn't trap it.}
7. Nf3 Nd7 {Stop Ne5 and prepare ...Ngf6.}
8. h5 Bh7 9. Bd3 Bxd3 {Trade off White's best attacking piece.}
10. Qxd3 e6 {Solid structure; ...Ngf6, ...Be7 and ...O-O next.}
*

1. e4 c6 2. Nc3 d5 3. Nf3 Bg4 {Pin the knight; you are happy to trade it.} 4. h3 Bxf3 5. Qxf3 e6 {Solid; White has the bishop pair but no targets.} *

1. e4 c6 2. c4 d5 {Hit the centre anyway.} 3. exd5 cxd5 4. cxd5 Nf6 {Win the pawn back with ...Nxd5.} *`,
  },
  {
    id: "starter-qgd",
    name: "Queen's Gambit Declined",
    side: "b",
    blurb: "Classical answer to 1.d4: hold d5 with ...e6 and develop smoothly.",
    pgn: `
1. d4 d5 {Meet the centre pawn head-on.}
2. c4 e6 {Decline the gambit; d5 stays protected.}
3. Nc3 Nf6 {Develop and guard d5 again.}
4. Bg5
( 4. Nf3 Be7 5. Bf4 O-O 6. e3 c5 {Strike the centre once castled.} 7. dxc5 Bxc5 {Recapture with development.} )
( 4. cxd5 exd5 {Open the c8 bishop's diagonal.} 5. Bg5 Be7 6. e3 c6 {The Carlsbad structure: support d5 and keep it simple.} 7. Bd3 Nbd7 8. Qc2 O-O )
4... Be7 {Break the pin before anything else.}
5. e3 O-O {Castle early.}
6. Nf3 h6 {Ask the bishop a question.}
7. Bh4 b6 {The Tartakower: the c8 bishop goes to b7.}
*

1. d4 d5 2. c4 e6 3. Nf3 Nf6 4. g3 {The Catalan.} Be7 5. Bg2 O-O 6. O-O dxc4 {Take the pawn when White has castled; hold it or return it for easy development.} *

1. d4 d5 2. c4 e6 3. cxd5 exd5 4. Nc3 Nf6 5. Bg5 c6 {Solid support for d5.} *

1. d4 d5 2. Nf3 Nf6 3. c4 e6 {Transpose to the QGD.} 4. Nc3 Be7 *

1. d4 d5 2. Bf4 Nf6 {Against the London.} 3. e3 e6 4. Nf3 c5 {Hit d4 before White's setup is complete.} 5. c3 Nc6 *

1. d4 d5 2. e3 Nf6 3. Bd3 c5 {Against the Colle, take space with ...c5.} 4. c3 Nc6 *`,
  },
];
