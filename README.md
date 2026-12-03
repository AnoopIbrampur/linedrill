# LineDrill

**Live: https://anoopibrampur.github.io/linedrill/**

A free chess opening trainer. Build a repertoire, then train it by playing the moves yourself, with spaced repetition (FSRS) deciding when each line comes back.

Everything runs in the browser. There's no account and no server, and your data stays in localStorage (export a JSON backup from Settings).

## Features

- **Repertoires as move trees.** One side per repertoire. Your side has one move per position, the opponent can have as many replies as you want to prepare. Every root-to-leaf path is a trainable line.
- **Six training modes**
  - **Learn**: new lines. First pass shows an arrow and the note for each of your moves, second pass is from memory. Passing it creates the FSRS card.
  - **Practice**: the FSRS due queue. A wrong move grades *Again*, a hint grades *Hard*, clean grades *Good*, and fast & clean grades *Easy*.
  - **Drill**: random lines, no scheduling, clean-streak counter.
  - **Time Trial**: 2 minutes, +1 per correct move, a mistake costs 5 s, best score saved per repertoire.
  - **Puzzles**: dropped into a random position from the middle of one of your lines, with no move history. Find your next 1 to 3 moves. Best streak is saved, and a missed puzzle makes that line due in Practice right away.
  - **Arena**: rated games (start 950, per repertoire, unlocks after 2 learned lines). One wrong move loses. With a Lichess token, opponents sample the moves real Lichess players make at your rating. When they leave your repertoire, you win and the position is logged under **Gaps** so you can add an answer in one click.
- **Coverage score.** Checks your repertoire against real Lichess games at a rating you pick: the share of games where the opponent stays inside your prep until your line ends, plus the gaps you'll hit most often, ranked by how often they come up. One click on a gap opens the editor there. Needs a Lichess token (see below).
- **Wrong moves explained.** You see the repertoire move with its note, and you're told when a move is another line of your own repertoire.
- **Import**: paste or upload PGN (nested variations become separate lines, `{comments}` become notes), or import a public/unlisted Lichess study.
- **Editor**: play moves on the board to add them, write notes, prune branches, merge more PGN, export the whole repertoire as PGN.
- **Opening library: 30 ready-made repertoires (15 per side)** with original notes, filterable by side, tag and accent-insensitive search.
  - White: Italian, Ruy Lopez, Scotch, Vienna, Evans Gambit, King's Gambit, Queen's Gambit, Catalan, London, Trompowsky, English, Réti, King's Indian Attack, Alapin (2.c3) and Smith-Morra (vs the Sicilian).
  - Black: Sicilian Najdorf, Sicilian Dragon, French, Caro-Kann, Scandinavian, Pirc, Petrov Defense, 1...e5 Open Games, Queen's Gambit Declined, Slav, King's Indian, Grünfeld Defense, Nimzo/Queen's Indian, Benko Gambit, Dutch Leningrad.
- **Move list and navigation like chess.com**: numbered move list (click any move to jump), player bars with captured pieces and material lead, first/back/forward/latest/flip buttons and arrow keys. Forward at the latest move shows the move you should play (counts as a hint). Touching the board while looking back returns to the game.
- **Premoves**: move while the opponent is thinking; it plays the instant it is your turn if still legal. Right-click or Esc cancels; can be turned off in Settings.
- **Play the bot**: full games against a built-in engine at three levels, Beginner (~600), Intermediate (~1050) and Advanced (~1600). Pick White, Black or random; takeback, resign and premoves work; your win/loss/draw record is kept per level. An evaluation bar beside the board shows who is better (it follows the move you're viewing and can be switched off), and a Hint button (or H) draws the engine's best move as an arrow. After a game, **Game review** rates every move (Book, Best, Excellent, Good, Inaccuracy, Mistake, Blunder) by how much winning chance it gave away, shows each side's accuracy and an evaluation graph, and steps you through your mistakes with the better move drawn on the board. The two stronger bots open with lines from the library, so you meet your repertoire in real games. The engine is a small alpha-beta search written for this app (material and piece-square tables, quiescence search, transposition table) and runs in a Web Worker. The ratings are targets set by search depth, noise and occasional random moves, not measured against rated players.
- **Board themes**: 10 board colour themes and 2 piece sets, picked in Settings with a live preview.
- **Move sounds**: separate synthesized sounds for moves, captures, checks, castling, promotion and mate (toggle in Settings).
- Day streak, due counts, keyboard shortcuts (`H` hint, `Enter` next, `Esc` back).
- **Design**: Apple-style interface that follows your system light/dark setting, with translucent bars, a bottom tab bar on phones, visible keyboard focus, and support for reduced motion, reduced transparency and increased contrast.

## Lichess explorer token

The Lichess opening explorer now requires authentication. To have Arena use real-player moves and to calculate coverage, create a personal token at <https://lichess.org/account/oauth/token/create> with **no scopes**, and paste it in Settings. It is stored only in your browser. Without a token, Arena opponents choose among your own prepared replies.

## Run

```bash
npm install
npm run dev      # http://localhost:5199
npm test         # tree/PGN unit tests
npm run build    # static site in dist/
```

## Not included (yet)

- Cloud sync between devices (use export/import)

## Credits

- Board: [cm-chessboard](https://github.com/shaack/cm-chessboard) (MIT). Pieces: "staunty" set from Lichess (CC BY-NC-SA 4.0).
- Icons: paths adapted from [Lucide](https://lucide.dev) (ISC).
- Rules: [chess.js](https://github.com/jhlywa/chess.js) (BSD-2). PGN: [@mliebelt/pgn-parser](https://github.com/mliebelt/pgn-parser) (Apache-2.0). Scheduling: [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs) (MIT).

Code: MIT.
