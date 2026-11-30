// Thin wrapper around cm-chessboard + chess.js for legal move input.
// @ts-expect-error untyped JS module
import { Chessboard, COLOR, INPUT_EVENT_TYPE, BORDER_TYPE } from "cm-chessboard/src/Chessboard.js";
// @ts-expect-error untyped JS module
import { Markers, MARKER_TYPE } from "cm-chessboard/src/extensions/markers/Markers.js";
// @ts-expect-error untyped JS module
import { Arrows, ARROW_TYPE } from "cm-chessboard/src/extensions/arrows/Arrows.js";
import { Chess, type Move } from "chess.js";
import type { Side } from "./tree";

export type MoveHandler = (move: Move) => void;

/* eslint-disable @typescript-eslint/no-explicit-any */
export class Board {
  cb: any;
  chess: Chess;
  private onMove: MoveHandler | null = null;
  private inputSide: Side | null = null;

  constructor(el: HTMLElement, orientation: Side = "w") {
    this.chess = new Chess();
    this.cb = new Chessboard(el, {
      position: this.chess.fen(),
      orientation: orientation === "w" ? COLOR.white : COLOR.black,
      assetsUrl: import.meta.env.BASE_URL + "cm/",
      style: {
        cssClass: "linedrill",
        borderType: BORDER_TYPE.none,
        pieces: { file: "pieces/staunty.svg" },
        animationDuration: 220,
      },
      extensions: [{ class: Markers, props: { autoMarkers: MARKER_TYPE.square } }, { class: Arrows }],
    });
  }

  get fen() {
    return this.chess.fen();
  }

  turn(): Side {
    return this.chess.turn();
  }

  async reset(fen?: string) {
    this.chess = fen ? new Chess(fen) : new Chess();
    this.clearAnnotations();
    await this.cb.setPosition(this.chess.fen(), false);
  }

  async setOrientation(side: Side) {
    await this.cb.setOrientation(side === "w" ? COLOR.white : COLOR.black);
  }

  /** Play a move programmatically (SAN). Returns the move or null. */
  async play(san: string, animate = true): Promise<Move | null> {
    let mv: Move;
    try {
      mv = this.chess.move(san);
    } catch {
      return null;
    }
    this.clearAnnotations();
    this.lastMove(mv.from, mv.to);
    await this.cb.setPosition(this.chess.fen(), animate);
    return mv;
  }

  async undo() {
    this.chess.undo();
    this.clearAnnotations();
    await this.cb.setPosition(this.chess.fen(), true);
  }

  lastMove(from: string, to: string) {
    this.cb.removeMarkers(MARKER_TYPE.frame);
    this.cb.addMarker(MARKER_TYPE.frame, from);
    this.cb.addMarker(MARKER_TYPE.frame, to);
  }

  hintSquare(sq: string) {
    this.cb.addMarker(MARKER_TYPE.circlePrimary, sq);
  }

  arrow(from: string, to: string, kind: "good" | "bad" | "info" = "good") {
    const t = kind === "good" ? ARROW_TYPE.success : kind === "bad" ? ARROW_TYPE.danger : ARROW_TYPE.info;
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
    if (this.inputOn) return;
    this.inputOn = true;
    this.cb.enableMoveInput((ev: any) => {
      switch (ev.type) {
        case INPUT_EVENT_TYPE.moveInputStarted: {
          if (!this.accepting || this.chess.turn() !== this.inputSide) return false;
          return this.chess.moves({ square: ev.squareFrom, verbose: true }).length > 0;
        }
        case INPUT_EVENT_TYPE.validateMoveInput: {
          if (!this.accepting) return false;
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
