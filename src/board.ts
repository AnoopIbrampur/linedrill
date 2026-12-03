// Thin wrapper around cm-chessboard + chess.js for legal move input.
// @ts-expect-error untyped JS module
import { Chessboard, COLOR, INPUT_EVENT_TYPE, BORDER_TYPE } from "cm-chessboard/src/Chessboard.js";
// @ts-expect-error untyped JS module
import { Markers, MARKER_TYPE } from "cm-chessboard/src/extensions/markers/Markers.js";
// @ts-expect-error untyped JS module
import { Arrows, ARROW_TYPE } from "cm-chessboard/src/extensions/arrows/Arrows.js";
import { Chess, type Move } from "chess.js";
import type { Side } from "./tree";
import { sfx } from "./sfx";
import { currentPieceSet } from "./themes";
import { data } from "./store";

const PREMOVE = { class: "marker-premove", slice: "markerSquare" };

export type MoveHandler = (move: Move) => void;

/** One played half-move, kept so the user can step back through the game. */
export interface PlyRec {
  san: string;
  from: string;
  to: string;
  fen: string; // position after the move
  color: Side;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
export class Board {
  cb: any;
  chess: Chess;
  private onMove: MoveHandler | null = null;
  private inputSide: Side | null = null;

  /** Moves played since the last reset, and how many of them the board is showing. */
  history: PlyRec[] = [];
  startFen: string;
  view = 0;
  private flipped = false;
  private side: Side = "w";
  private saved: { arrows: any[]; markers: any[] } | null = null;
  private listeners: (() => void)[] = [];
  /** A move queued while the opponent is to move; played as soon as it's your turn (if legal). */
  premove: { from: string; to: string } | null = null;
  /** Called when the user presses "forward" while already at the latest move. */
  onForwardAtLive: (() => void) | null = null;

  constructor(el: HTMLElement, orientation: Side = "w") {
    this.chess = new Chess();
    this.startFen = this.chess.fen();
    this.side = orientation;
    this.cb = new Chessboard(el, {
      position: this.chess.fen(),
      orientation: orientation === "w" ? COLOR.white : COLOR.black,
      assetsUrl: import.meta.env.BASE_URL + "cm/",
      style: {
        cssClass: "linedrill",
        borderType: BORDER_TYPE.none,
        pieces: { file: `pieces/${currentPieceSet()}.svg` },
        animationDuration: 220,
      },
      extensions: [{ class: Markers, props: { autoMarkers: MARKER_TYPE.square } }, { class: Arrows }],
    });
    // Right-click cancels a premove, like on chess.com.
    el.addEventListener("contextmenu", (e) => {
      if (!this.premove) return;
      e.preventDefault();
      this.cancelPremove();
    });
  }

  // ---- premoves ----
  private canPremove() {
    return data.settings.premoves !== false && this.inputSide !== null && this.chess.turn() !== this.inputSide && this.live;
  }

  /** Squares a piece could go to if it were its side's turn (pseudo-legal, as premoves are). */
  private premoveTargets(from: string): string[] {
    const parts = this.chess.fen().split(" ");
    parts[1] = parts[1] === "w" ? "b" : "w";
    parts[3] = "-";
    try {
      const c = new Chess(parts.join(" "), { skipValidation: true });
      return c.moves({ square: from as never, verbose: true }).map((m) => m.to);
    } catch {
      return [];
    }
  }

  private setPremove(from: string, to: string) {
    this.cancelPremove();
    this.premove = { from, to };
    this.cb.addMarker(PREMOVE, from);
    this.cb.addMarker(PREMOVE, to);
  }

  cancelPremove() {
    if (!this.premove) return false;
    this.premove = null;
    this.cb.removeMarkers(PREMOVE);
    return true;
  }

  /** If a premove is waiting and it's now legal, play it and hand it to `onMove`. */
  private firePremove(onMove: MoveHandler) {
    const pm = this.premove;
    if (!pm) return;
    this.cancelPremove();
    let mv: Move;
    try {
      mv = this.chess.move({ from: pm.from, to: pm.to, promotion: "q" });
    } catch {
      return; // no longer legal: drop it quietly
    }
    this.accepting = false;
    this.record(mv);
    this.cb.setPosition(this.chess.fen(), true).then(() => onMove(mv));
  }

  get fen() {
    return this.chess.fen();
  }

  turn(): Side {
    return this.chess.turn();
  }

  async reset(fen?: string) {
    this.chess = fen ? new Chess(fen) : new Chess();
    this.startFen = this.chess.fen();
    this.history = [];
    this.view = 0;
    this.saved = null;
    this.premove = null;
    this.cb.removeMarkers(PREMOVE);
    this.clearAnnotations();
    await this.cb.setPosition(this.chess.fen(), false);
    this.emit();
  }

  /** The side at the bottom of the board, respecting a manual flip. */
  get bottom(): Side {
    return this.flipped ? (this.side === "w" ? "b" : "w") : this.side;
  }

  async setOrientation(side: Side) {
    this.side = side;
    await this.cb.setOrientation(this.bottom === "w" ? COLOR.white : COLOR.black);
    this.emit();
  }

  async flip() {
    this.flipped = !this.flipped;
    await this.setOrientation(this.side);
  }

  // ---- history navigation ----
  get live() {
    return this.view === this.history.length;
  }

  onChange(fn: () => void) {
    this.listeners.push(fn);
  }

  offChange(fn: () => void) {
    this.listeners = this.listeners.filter((f) => f !== fn);
  }

  private emit() {
    for (const fn of this.listeners) fn();
  }

  fenAt(i: number) {
    return i <= 0 ? this.startFen : this.history[i - 1].fen;
  }

  /** Show the position after `i` half-moves (0 = start). Input is paused until back at the latest move. */
  async goto(i: number) {
    i = Math.max(0, Math.min(this.history.length, i));
    if (i === this.view) return;
    // Stepping through the game makes the move's sound, like on chess.com.
    if (i === this.view + 1) sfx.forMove(this.history[i - 1].san);
    else sfx.move();
    if (this.live) {
      // leaving the live position: stash hints/arrows so they come back on return
      this.saved = {
        arrows: this.cb.getArrows().map((a: any) => ({ type: a.type, from: a.from, to: a.to })),
        markers: this.cb.getMarkers().filter((m: any) => m.type !== MARKER_TYPE.square).map((m: any) => ({ type: m.type, square: m.square })),
      };
    }
    this.view = i;
    this.cb.removeArrows();
    this.cb.removeMarkers();
    if (this.live && this.saved) {
      for (const a of this.saved.arrows) this.cb.addArrow(a.type, a.from, a.to);
      for (const m of this.saved.markers) this.cb.addMarker(m.type, m.square);
      this.saved = null;
    } else if (i > 0) {
      const r = this.history[i - 1];
      this.cb.addMarker(MARKER_TYPE.frame, r.from);
      this.cb.addMarker(MARKER_TYPE.frame, r.to);
    }
    this.emit();
    await this.cb.setPosition(this.fenAt(i), true);
  }

  back() { return this.goto(this.view - 1); }
  first() { return this.goto(0); }
  last() { return this.goto(this.history.length); }
  forward() {
    if (this.live) return this.onForwardAtLive?.();
    return this.goto(this.view + 1);
  }

  private async snapToLive() {
    if (!this.live) await this.goto(this.history.length);
  }

  private record(mv: Move) {
    this.history.push({ san: mv.san, from: mv.from, to: mv.to, fen: this.chess.fen(), color: mv.color as Side });
    this.view = this.history.length;
    sfx.forMove(mv.san);
    this.emit();
  }

  /** Play a move programmatically (SAN). Returns the move or null. */
  async play(san: string, animate = true): Promise<Move | null> {
    await this.snapToLive();
    let mv: Move;
    try {
      mv = this.chess.move(san);
    } catch {
      return null;
    }
    this.clearAnnotations();
    this.lastMove(mv.from, mv.to);
    this.record(mv);
    await this.cb.setPosition(this.chess.fen(), animate);
    return mv;
  }

  async undo() {
    await this.snapToLive();
    this.chess.undo();
    this.history.pop();
    this.view = this.history.length;
    this.clearAnnotations();
    this.emit();
    await this.cb.setPosition(this.chess.fen(), true);
  }

  lastMove(from: string, to: string) {
    this.cb.removeMarkers(MARKER_TYPE.frame);
    this.cb.addMarker(MARKER_TYPE.frame, from);
    this.cb.addMarker(MARKER_TYPE.frame, to);
  }

  hintSquare(sq: string) {
    this.snapToLive();
    this.cb.addMarker(MARKER_TYPE.circlePrimary, sq);
  }

  /** Draw an arrow. By default it first returns to the live position (training hints); pass
   *  `snap: false` to annotate the position being viewed (game review). */
  arrow(from: string, to: string, kind: "good" | "bad" | "info" = "good", snap = true) {
    const t = kind === "good" ? ARROW_TYPE.success : kind === "bad" ? ARROW_TYPE.danger : ARROW_TYPE.info;
    if (snap) this.snapToLive();
    this.cb.addArrow(t, from, to);
  }

  flashWrong(sq: string) {
    this.cb.addMarker(MARKER_TYPE.circleDangerFilled, sq);
    setTimeout(() => this.cb.removeMarkers(MARKER_TYPE.circleDangerFilled), 700);
  }

  clearAnnotations() {
    this.cb.removeArrows();
    this.cb.removeMarkers(MARKER_TYPE.circlePrimary);
    this.cb.removeMarkers(MARKER_TYPE.circleDangerFilled);
    this.cb.removeMarkers(MARKER_TYPE.frame);
  }

  private accepting = false;
  private inputOn = false;
  private pending: Move | null = null;

  /** Let the user move pieces of `side`. Legal moves only; promotion auto-queens.
   *  cm-chessboard input stays enabled for the board's lifetime; we gate it with `accepting`,
   *  because toggling it mid-move leaves its internal state stale and eats the next click. */
  enableInput(side: Side, onMove: MoveHandler) {
    this.onMove = onMove;
    this.inputSide = side;
    this.accepting = true;
    if (this.premove && this.chess.turn() === side) this.firePremove(onMove);
    if (this.inputOn) return;
    this.inputOn = true;
    this.cb.enableMoveInput((ev: any) => {
      switch (ev.type) {
        case INPUT_EVENT_TYPE.moveInputStarted: {
          if (!this.live) {
            // touching the board while looking back returns to the game, like on chess.com
            this.goto(this.history.length);
            return false;
          }
          if (!this.accepting || this.chess.turn() !== this.inputSide) {
            // opponent to move: allow picking up your own piece to queue a premove
            if (!this.canPremove()) return false;
            const p = this.chess.get(ev.squareFrom);
            return !!p && p.color === this.inputSide && this.premoveTargets(ev.squareFrom).length > 0;
          }
          return this.chess.moves({ square: ev.squareFrom, verbose: true }).length > 0;
        }
        case INPUT_EVENT_TYPE.validateMoveInput: {
          if (!this.accepting || this.chess.turn() !== this.inputSide) {
            if (this.canPremove() && this.premoveTargets(ev.squareFrom).includes(ev.squareTo)) this.setPremove(ev.squareFrom, ev.squareTo);
            return false; // the piece snaps back; the queued move shows as highlighted squares
          }
          const legal = this.chess.moves({ square: ev.squareFrom, verbose: true }).find((m) => m.to === ev.squareTo);
          if (!legal) return false; // illegal, or re-selecting a friendly piece
          this.accepting = false;
          this.pending = this.chess.move({ from: ev.squareFrom, to: ev.squareTo, promotion: "q" });
          return true;
        }
        case INPUT_EVENT_TYPE.moveInputFinished: {
          const mv = this.pending;
          this.pending = null;
          if (!mv) return;
          this.record(mv);
          // re-sync rendering (castling rook, en passant, promotion), then hand off
          setTimeout(() => {
            this.cb.setPosition(this.chess.fen(), false);
            this.onMove?.(mv);
          }, 0);
          return;
        }
      }
      return undefined;
    });
  }

  disableInput() {
    this.accepting = false;
    this.onMove = null;
  }

  destroy() {
    this.cb.destroy();
  }
}
