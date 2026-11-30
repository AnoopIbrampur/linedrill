import type { Starter } from "./types";

export const ruyLopez: Starter = {
  id: "starter-ruy",
  name: "Ruy Lopez",
  side: "w",
  tags: ["1.e4", "classical"],
  blurb: "The Spanish: pressure the e5 defender with Bb5 and build a big centre with c3 and d4.",
  pgn: `
1. e4 {Take the centre.} e5
2. Nf3 {Attack e5 straight away.} Nc6
( 2... Nf6 {Petroff.} 3. Nxe5 {Grab the pawn.} d6 4. Nf3 Nxe4 5. d4 {Central space first.} d5 6. Bd3 {Challenge the e4 knight.} )
( 2... d6 {Philidor.} 3. d4 {Black is passive; take space.} exd4 4. Nxd4 Nf6 5. Nc3 Be7 6. Be2 {Simple development, castle next.} )
3. Bb5 {The Spanish bishop hits the knight that guards e5.} a6
( 3... Nf6 {The Berlin.} 4. O-O {Castle; e4 is poisoned for now.} Nxe4 5. d4 {Open the centre while Black's king is still home.} Nd6 6. Bxc6 dxc6 7. dxe5 Nf5 8. Qxd8+ {The Berlin endgame: you have the healthier pawn majority.} Kxd8 )
( 3... Bc5 {The Classical.} 4. O-O {King first.} Nd4 5. Nxd4 Bxd4 6. c3 {Kick the bishop and get d4 in.} Bb6 7. d4 )
( 3... d6 {Old Steinitz.} 4. d4 {Exploit the passive setup with central space.} Bd7 5. Nc3 Nf6 6. O-O Be7 7. Re1 )
( 3... Nd4 {Bird's Defence.} 4. Nxd4 {Trade and take a lead in development.} exd4 5. O-O c6 6. Bc4 {Keep the bishop.} Nf6 7. Re1 {Hit e-file before Black castles.} )
( 3... f5 {The sharp Schliemann.} 4. Nc3 {Develop and add pressure on e4.} fxe4 5. Nxe4 d5 6. Nxe5 {Take the centre pawn.} dxe4 7. Nxc6 Qg5 8. Qe2 {Pin the e-pawn and defend.} Nf6 9. f4 )
4. Ba4 {Keep the pin alive.} Nf6
( 4... d6 {Modern Steinitz.} 5. c3 {Prepare d4 with support.} Bd7 6. d4 )
5. O-O {Castle; e4 is safe because of tactics on the e-file.} Be7
( 5... Nxe4 {The Open Spanish.} 6. d4 {Strike back in the centre right away.} b5 7. Bb3 d5 8. dxe5 {Gain space on the kingside.} Be6 9. c3 {Keep a retreat for the bishop on c2.} )
6. Re1 {Protect e4 so Bxc6 becomes a real threat.} b5
7. Bb3 d6
( 7... O-O {Invites the Marshall.} 8. c3 d5 {The Marshall Attack.} 9. exd5 {Accept the pawn.} Nxd5 10. Nxe5 Nxe5 11. Rxe5 c6 12. d4 {Solid: get pieces out before Black's attack lands.} )
8. c3 {Prepare d4 and keep a home for the bishop on c2.} O-O
9. h3 {Stop ...Bg4 before playing d4. The heart of the Closed Spanish.}
*`,
};
