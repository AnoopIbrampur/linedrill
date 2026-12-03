// chess.com-style game furniture around a Board: move list, player bars with captured
// pieces and material, and first/back/forward/last/flip controls with arrow-key support.
import type { Board } from "./board";
import type { Side } from "./tree";
import { esc } from "./ui";
import { icon } from "./icons";

import { currentPieceSet } from "./themes";

const sprite = () => `${import.meta.env.BASE_URL}cm/pieces/${currentPieceSet()}.svg`;
const piece = (color: Side, type: string, cls = "cap") =>
  `<svg class="${cls}" viewBox="0 0 40 40" aria-hidden="true"><use href="${sprite()}#${color}${type}"/></svg>`;

// ---------- Material ----------
const START: Record<string, number> = { p: 8, n: 2, b: 2, r: 2, q: 1 };
const VALUE: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9 };
const ORDER = ["p", "n", "b", "r", "q"];

export interface Material {
  /** Pieces each side has captured (the opponent's piece types), cheapest first. */
  captured: Record<Side, string[]>;
  /** White material minus Black material. */
  diff: number;
}

export function material(fen: string): Material {
  const count: Record<string, number> = {};
  for (const ch of fen.split(" ")[0]) if (/[pnbrqPNBRQ]/.test(ch)) count[ch] = (count[ch] ?? 0) + 1;
  const captured: Record<Side, string[]> = { w: [], b: [] };
  let diff = 0;
  for (const t of ORDER) {
    const w = count[t.toUpperCase()] ?? 0;
    const b = count[t] ?? 0;
    diff += (w - b) * VALUE[t];
    for (let i = 0; i < Math.max(0, START[t] - b); i++) captured.w.push(t); // white took black's
    for (let i = 0; i < Math.max(0, START[t] - w); i++) captured.b.push(t);
  }
  return { captured, diff };
}

// ---------- Move list ----------
export interface MoveRow {
  num: number;
  w?: { san: string; i: number }; // i = plies shown after this move
  b?: { san: string; i: number };
}

/** Group plies into numbered rows, starting from any position (e.g. a puzzle with Black to move). */
export function moveRows(startFen: string, sans: string[]): MoveRow[] {
  const [, turn, , , , full] = startFen.split(" ");
  let num = parseInt(full) || 1;
  let color: Side = turn === "b" ? "b" : "w";
  const rows: MoveRow[] = [];
  let row: MoveRow | null = null;
  sans.forEach((san, k) => {
    if (color === "w" || !row) {
      row = { num };
      rows.push(row);
    }
    row[color] = { san, i: k + 1 };
    if (color === "b") num++;
    color = color === "w" ? "b" : "w";
    if (color === "w") row = null;
  });
  return rows;
}

/** Optional per-move decoration (e.g. game-review badges), keyed by plies shown after the move. */
export type Decorate = (i: number) => { cls: string; html: string } | null;

/** Render numbered move rows; `cur` = plies shown (0 = start). Moves after `cur` are drawn dimmed. */
export function renderRows(el: HTMLElement, startFen: string, sans: string[], cur: number, onPick: (i: number) => void, empty = "Moves will appear here.", decorate?: Decorate | null) {
  const rows = moveRows(startFen, sans);
  if (!rows.length) {
    el.innerHTML = `<p class="moves-empty muted small">${esc(empty)}</p>`;
    return;
  }
  const cell = (m?: { san: string; i: number }) => {
    if (!m) return `<span class="mv empty">…</span>`;
    const d = decorate?.(m.i);
    return `<button class="mv ${m.i === cur ? "cur" : m.i > cur ? "ahead" : ""} ${d?.cls ?? ""}" data-i="${m.i}" aria-current="${m.i === cur}">${d?.html ?? ""}${esc(m.san)}</button>`;
  };
  el.innerHTML = rows.map((r) => `<div class="mrow"><span class="mnum">${r.num}.</span>${cell(r.w)}${cell(r.b)}</div>`).join("");
  el.querySelectorAll<HTMLButtonElement>(".mv[data-i]").forEach((b) => (b.onclick = () => onPick(+b.dataset.i!)));
  const c = el.querySelector<HTMLElement>(".mv.cur");
  if (c) {
    // keep the current move visible without scrolling the page
    const top = c.offsetTop - el.offsetTop;
    if (top < el.scrollTop || top > el.scrollTop + el.clientHeight - c.offsetHeight) el.scrollTop = top - el.clientHeight / 2;
  } else if (cur === sans.length) el.scrollTop = el.scrollHeight;
}

export function renderMoveList(el: HTMLElement, board: Board, decorate?: Decorate | null) {
  renderRows(el, board.startFen, board.history.map((h) => h.san), board.view, (i) => board.goto(i), undefined, decorate);
}

// ---------- Player bars ----------
export function renderPlayer(el: HTMLElement, board: Board, side: Side, name: string) {
  const fen = board.fenAt(board.view);
  const m = material(fen);
  const lead = side === "w" ? m.diff : -m.diff;
  const toMove = fen.split(" ")[1] === side;
  const opp: Side = side === "w" ? "b" : "w";
  el.innerHTML = `
    <span class="avatar ${side}">${piece(side, "k", "av")}</span>
    <span class="pname">${esc(name)}</span>
    <span class="caps">${m.captured[side].map((t) => piece(opp, t)).join("")}${lead > 0 ? `<span class="lead">+${lead}</span>` : ""}</span>
    ${toMove ? `<span class="to-move" title="To move"></span>` : ""}`;
}

// ---------- Controls ----------
export function navHtml() {
  return `<div class="board-nav game-nav" role="toolbar" aria-label="Move navigation">
    <button class="btn icon-btn" data-nav="first" title="First move (↑)" aria-label="First move">${icon("skipBack")}</button>
    <button class="btn icon-btn" data-nav="back" title="Previous move (←)" aria-label="Previous move">${icon("chevronLeft")}</button>
    <button class="btn icon-btn" data-nav="forward" title="Next move (→)" aria-label="Next move">${icon("chevronRight")}</button>
    <button class="btn icon-btn" data-nav="last" title="Latest move (↓)" aria-label="Latest move">${icon("skipForward")}</button>
    <button class="btn icon-btn" data-nav="flip" title="Flip board (F)" aria-label="Flip board">${icon("flip")}</button>
  </div>`;
}

/** Wire up controls, move list and player bars; everything re-renders when the board changes. */
export function mountGameUI(root: HTMLElement, board: Board, names: (side: Side) => string, opts: { decorate?: () => Decorate | null } = {}) {
  const moves = root.querySelector<HTMLElement>("#moves");
  const top = root.querySelector<HTMLElement>("#pl-top");
  const bot = root.querySelector<HTMLElement>("#pl-bot");
  const nav = root.querySelector<HTMLElement>(".game-nav");
  const draw = () => {
    if (moves) renderMoveList(moves, board, opts.decorate?.());
    const b = board.bottom;
    const t: Side = b === "w" ? "b" : "w";
    if (top) renderPlayer(top, board, t, names(t));
    if (bot) renderPlayer(bot, board, b, names(b));
    if (nav) {
      const at0 = board.view === 0;
      (nav.querySelector('[data-nav="first"]') as HTMLButtonElement).disabled = at0;
      (nav.querySelector('[data-nav="back"]') as HTMLButtonElement).disabled = at0;
      (nav.querySelector('[data-nav="last"]') as HTMLButtonElement).disabled = board.live;
      const fwd = nav.querySelector('[data-nav="forward"]') as HTMLButtonElement;
      fwd.disabled = board.live && !board.onForwardAtLive;
      fwd.title = board.live && board.onForwardAtLive ? "Show your next move (→)" : "Next move (→)";
      root.classList.toggle("reviewing", !board.live);
    }
  };
  board.onChange(draw);
  nav?.querySelectorAll<HTMLButtonElement>("[data-nav]").forEach((b) => {
    b.onclick = () => navAction(board, b.dataset.nav!);
  });
  draw();
  return draw;
}

function navAction(board: Board, what: string) {
  if (what === "first") board.first();
  else if (what === "back") board.back();
  else if (what === "forward") board.forward();
  else if (what === "last") board.last();
  else if (what === "flip") board.flip();
}

/** Arrow keys like chess.com: ← back, → forward, ↑ first, ↓ latest, F flip. Returns true if handled. */
export function navKey(e: KeyboardEvent, board: Board): boolean {
  const map: Record<string, string> = { ArrowLeft: "back", ArrowRight: "forward", ArrowUp: "first", ArrowDown: "last", Home: "first", End: "last", f: "flip", F: "flip" };
  const what = map[e.key];
  if (!what || e.metaKey || e.ctrlKey || e.altKey) return false;
  e.preventDefault();
  navAction(board, what);
  return true;
}
