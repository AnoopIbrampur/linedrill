// Runs one repertoire line on the board: auto-plays the opponent, checks the user's moves.
import type { Board } from "./board";
import { childrenAt, sideOfPly, type Line, type Repertoire } from "./tree";
import { sfx } from "./sfx";

export interface Feedback {
  kind: "info" | "good" | "bad" | "note";
  text: string;
}

export interface RunResult {
  mistakes: number;
  hints: number;
  seconds: number;
  userMoves: number;
  aborted: boolean;
}

export interface RunOptions {
  board: Board;
  rep: Repertoire;
  line: Line;
  guided?: boolean; // show the expected move as an arrow + the note before the move (Learn)
  revealAfterMistake?: boolean; // default true
  delay?: number;
  onFeedback: (f: Feedback) => void;
  onPly?: (ply: number) => void;
  onCorrect?: () => void;
  onMistake?: () => void;
  fromPly?: number; // start mid-line from the position before this ply (Puzzles)
  maxUserMoves?: number; // stop after this many correct user moves
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export class LineRunner {
  private hints = 0;
  private mistakes = 0;
  private hintLevel = 0;
  private ply = 0;
  private aborted = false;
  private resolveDone: ((r: RunResult) => void) | null = null;
  private started = 0;
  private userDone = 0;
  readonly done: Promise<RunResult>;

  constructor(private o: RunOptions) {
    this.done = new Promise((r) => (this.resolveDone = r));
  }

  async start() {
    const { board, rep } = this.o;
    const from = this.o.fromPly ?? 0;
    const before = from > 0 ? this.o.line.nodes[from - 1] : null;
    await board.reset(before?.fen);
    if (before) board.lastMove(before.from, before.to);
    this.ply = from;
    await board.setOrientation(rep.side);
    this.started = performance.now();
    this.step();
  }

  abort() {
    this.aborted = true;
    this.o.board.disableInput();
    this.finish();
  }

  /** First press: highlight the piece. Second press: show the arrow. */
  hint() {
    const node = this.expected();
    if (!node) return;
    if (this.hintLevel === 0) {
      this.o.board.hintSquare(node.from);
      this.hintLevel = 1;
    } else {
      this.o.board.arrow(node.from, node.to, "info");
      this.hintLevel = 2;
    }
    this.hints++;
  }

  /** "Forward" at the latest position: show the move you should play (counts as a hint). */
  reveal() {
    const node = this.expected();
    if (!node || this.aborted || sideOfPly(this.ply) !== this.o.rep.side || this.hintLevel >= 2) return;
    this.o.board.arrow(node.from, node.to, "info");
    this.hintLevel = 2;
    this.hints++;
    this.o.onFeedback({ kind: "info", text: `Your move here is ${node.san}${node.comment ? `: ${node.comment}` : "."}` });
  }

  private expected() {
    return this.o.line.nodes[this.ply] ?? null;
  }

  private path() {
    return this.o.line.nodes.slice(0, this.ply).map((n) => n.san);
  }

  private async step(): Promise<void> {
    if (this.aborted) return;
    const { board, rep, line } = this.o;
    this.o.onPly?.(this.ply);
    if (this.ply >= line.nodes.length) return this.finish();
    const node = line.nodes[this.ply];
    if (sideOfPly(this.ply) !== rep.side) {
      board.disableInput();
      await wait(this.ply === 0 ? 350 : this.o.delay ?? 450);
      if (this.aborted) return;
      await board.play(node.san);
      sfx.move();
      if (node.comment) this.o.onFeedback({ kind: "note", text: node.comment });
      this.ply++;
      return this.step();
    }
    this.hintLevel = 0;
    if (this.o.guided) {
      board.arrow(node.from, node.to, "good");
      this.o.onFeedback({ kind: "info", text: node.comment ? `Play ${node.san}. ${node.comment}` : `Play ${node.san}.` });
    }
    board.enableInput(rep.side, (mv) => this.onUserMove(mv.san, mv.from, mv.to));
  }

  private async onUserMove(san: string, _from: string, to: string): Promise<void> {
    const { board, rep } = this.o;
    const node = this.expected()!;
    board.disableInput();
    if (san === node.san) {
      board.clearAnnotations();
      board.lastMove(node.from, node.to);
      sfx.move();
      this.o.onCorrect?.();
      if (!this.o.guided) {
        this.o.onFeedback(node.comment ? { kind: "good", text: `${san}. ${node.comment}` } : { kind: "good", text: `${san} ✓` });
      }
      this.ply++;
      this.userDone++;
      if (this.o.maxUserMoves && this.userDone >= this.o.maxUserMoves) return this.finish();
      return this.step();
    }
    // Wrong move
    const alternatives = childrenAt(rep, this.path()) ?? [];
    const otherRepMove = alternatives.some((c) => c.san === san);
    board.flashWrong(to);
    await wait(380);
    await board.undo();
    if (otherRepMove) {
      this.o.onFeedback({ kind: "info", text: `${san} is also in your repertoire here, but this line continues differently. Try again.` });
    } else {
      this.mistakes++;
      sfx.wrong();
      this.o.onMistake?.();
      const reveal = this.o.revealAfterMistake ?? true;
      if (reveal) {
        board.arrow(node.from, node.to, "bad");
        this.o.onFeedback({
          kind: "bad",
          text: `${san} isn't your move here. The repertoire move is ${node.san}${node.comment ? `: ${node.comment}` : "."}`,
        });
      } else {
        this.o.onFeedback({ kind: "bad", text: `${san} isn't your move here.` });
      }
    }
    board.enableInput(rep.side, (mv) => this.onUserMove(mv.san, mv.from, mv.to));
  }

  private finish() {
    this.resolveDone?.({
      mistakes: this.mistakes,
      hints: this.hints,
      seconds: (performance.now() - this.started) / 1000,
      userMoves: this.o.maxUserMoves ?? this.o.line.userMoves,
      aborted: this.aborted,
    });
    this.resolveDone = null;
  }
}
