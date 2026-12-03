// Game review UI, chess.com style: accuracy per player, move-class counts, an evaluation graph,
// badges in the move list, and a coach line with the best move drawn as an arrow.
import { Chess } from "chess.js";
import type { Board } from "./board";
import type { Analysis } from "./bot/engine";
import type { BotReply, BotRequest } from "./bot/worker";
import { bookMoves } from "./bot/book";
import type { Decorate } from "./gameui";
import { icon } from "./icons";
import { esc } from "./ui";
import type { Side } from "./tree";
import { buildReview, CLASS_INFO, CLASS_ORDER, evalText, winPct, type MoveClass, type Review } from "./review";

/** Engine time per position. With 2–3 workers in parallel a 40-move game takes ~10 seconds. */
const TIME_PER_POSITION = 250;
const NOTABLE: MoveClass[] = ["inaccuracy", "mistake", "blunder"];
const MARK: Record<MoveClass, { class: string; slice: string }> = Object.fromEntries(
  CLASS_ORDER.map((c) => [c, { class: `rv-sq rv-sq-${c}`, slice: "markerSquare" }]),
) as Record<MoveClass, { class: string; slice: string }>;

export const badge = (c: MoveClass) =>
  `<span class="rv-badge rv-${c}" title="${CLASS_INFO[c].label}" aria-label="${CLASS_INFO[c].label}">${c === "book" ? icon("library") : CLASS_INFO[c].glyph}</span>`;

const moveNo = (ply: number, color: Side) => `${Math.ceil(ply / 2)}${color === "w" ? "." : "..."}`;

export interface ReviewHandle {
  decorate: Decorate;
  stop: () => void;
}

export function startReview(o: {
  board: Board;
  me: Side;
  names: Record<Side, string>;
  el: HTMLElement;
  onExit: () => void;
  onNewGame: () => void;
  onAnalysis: (fen: string, a: Analysis) => void;
  redrawMoves: () => void;
}): ReviewHandle {
  const { board, me, el } = o;
  const fens = [board.startFen, ...board.history.map((h) => h.fen)];
  const sans = board.history.map((h) => h.san);
  const colors = board.history.map((h) => h.color);
  const analyses: (Analysis | undefined)[] = new Array(fens.length);
  let review: Review | null = null;
  let stopped = false;

  el.hidden = false;
  el.innerHTML = `
    <div class="rv-head"><h2>Game review</h2><button class="btn" id="rv-exit">${icon("chevronLeft")}Back to game</button></div>
    <div class="rv-progress" id="rv-progress">
      <p class="muted small" id="rv-ptext">Analysing your game…</p>
      <div class="bar"><span id="rv-pbar" style="width:0%"></span></div>
    </div>
    <div id="rv-body" hidden></div>`;
  el.querySelector<HTMLButtonElement>("#rv-exit")!.onclick = o.onExit;

  // ---- Analyse every position with a small worker pool ----
  const n = Math.max(1, Math.min(3, (navigator.hardwareConcurrency || 2) - 1));
  const workers = Array.from({ length: n }, () => new Worker(new URL("./bot/worker.ts", import.meta.url), { type: "module" }));
  let next = 0;
  let done = 0;
  const feed = (w: Worker) => {
    if (stopped || next >= fens.length) return;
    const i = next++;
    w.postMessage({ kind: "analyze", id: i, fen: fens[i], timeMs: TIME_PER_POSITION } satisfies BotRequest);
  };
  for (const w of workers) {
    w.onmessage = (e: MessageEvent<BotReply>) => {
      if (stopped || e.data.kind !== "analyze") return;
      analyses[e.data.id] = e.data.analysis;
      o.onAnalysis(e.data.fen, e.data.analysis);
      done++;
      const pct = Math.round((100 * done) / fens.length);
      el.querySelector<HTMLElement>("#rv-pbar")!.style.width = `${pct}%`;
      el.querySelector<HTMLElement>("#rv-ptext")!.textContent = `Analysing your game… ${done}/${fens.length} positions`;
      if (done === fens.length) finished();
      else feed(w);
    };
    feed(w);
  }

  function finished() {
    for (const w of workers) w.terminate();
    review = buildReview(sans, colors, analyses as Analysis[], (i) => bookMoves(fens[i]).includes(sans[i]));
    el.querySelector<HTMLElement>("#rv-progress")!.hidden = true;
    renderBody();
    board.onChange(draw);
    o.redrawMoves();
    board.first();
    draw();
  }

  function renderBody() {
    const r = review!;
    const opp: Side = me === "w" ? "b" : "w";
    const col = (s: Side) => `<div class="rv-acc"><span class="muted small">${esc(o.names[s])}</span><b>${r.accuracy[s].toFixed(1)}</b><span class="muted tiny">accuracy</span></div>`;
    const rows = CLASS_ORDER.map((c) => `<tr><td class="num">${r.counts[me][c]}</td><td>${badge(c)}<span>${CLASS_INFO[c].label}</span></td><td class="num">${r.counts[opp][c]}</td></tr>`).join("");
    const body = el.querySelector<HTMLElement>("#rv-body")!;
    body.hidden = false;
    body.innerHTML = `
      <div class="rv-accs">${col(me)}${col(opp)}</div>
      <div class="rv-graph" id="rv-graph" role="img" aria-label="Evaluation graph. Click to jump to a move.">${graphSvg()}</div>
      <div class="coach" id="rv-coach" aria-live="polite"></div>
      <div class="row gap rv-nav">
        <button class="btn" id="rv-prev">${icon("chevronLeft")}Previous mistake</button>
        <button class="btn" id="rv-next">Next mistake${icon("chevronRight")}</button>
      </div>
      <details class="rv-table"><summary>Move breakdown</summary>
        <table><thead><tr><th class="num">You</th><th></th><th class="num">Bot</th></tr></thead><tbody>${rows}</tbody></table>
      </details>
      <button class="btn primary" id="rv-new">${icon("rotate")}New game</button>`;
    const graph = body.querySelector<HTMLElement>("#rv-graph")!;
    graph.onclick = (e) => {
      const b = graph.getBoundingClientRect();
      board.goto(Math.round(((e.clientX - b.left) / b.width) * (fens.length - 1)));
    };
    const mine = r.moves.filter((m) => m.color === me && NOTABLE.includes(m.cls)).map((m) => m.ply);
    body.querySelector<HTMLButtonElement>("#rv-next")!.onclick = () => {
      const p = mine.find((x) => x > board.view);
      if (p) board.goto(p);
    };
    body.querySelector<HTMLButtonElement>("#rv-prev")!.onclick = () => {
      const p = [...mine].reverse().find((x) => x < board.view);
      if (p) board.goto(p);
    };
    body.querySelector<HTMLButtonElement>("#rv-new")!.onclick = o.onNewGame;
  }

  /** Area chart of White's winning chance; dots mark inaccuracies, mistakes and blunders. */
  function graphSvg() {
    const N = fens.length - 1 || 1;
    const pts = (analyses as Analysis[]).map((a, i) => `${(i / N) * 100},${100 - winPct(a)}`);
    const dots = review!.moves
      .filter((m) => NOTABLE.includes(m.cls))
      .map((m) => `<span class="rv-dot rv-${m.cls}" style="left:${(m.ply / N) * 100}%;top:${100 - winPct(m.after)}%" title="${esc(moveNo(m.ply, m.color) + m.san)}: ${CLASS_INFO[m.cls].label}"></span>`)
      .join("");
    return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <polygon points="0,100 ${pts.join(" ")} 100,100" class="rv-area"/>
        <line x1="0" y1="50" x2="100" y2="50" class="rv-mid"/>
      </svg>${dots}<span class="rv-cursor" id="rv-cursor"></span>`;
  }

  function clearMarks() {
    board.cb.removeArrows();
    for (const c of CLASS_ORDER) board.cb.removeMarkers(MARK[c]);
  }

  function draw() {
    if (stopped || !review) return;
    clearMarks();
    const i = board.view;
    const N = fens.length - 1 || 1;
    const cur = el.querySelector<HTMLElement>("#rv-cursor");
    if (cur) cur.style.left = `${(i / N) * 100}%`;
    const coach = el.querySelector<HTMLElement>("#rv-coach")!;
    const prev = el.querySelector<HTMLButtonElement>("#rv-prev")!;
    const nxt = el.querySelector<HTMLButtonElement>("#rv-next")!;
    const mine = review.moves.filter((m) => m.color === me && NOTABLE.includes(m.cls)).map((m) => m.ply);
    prev.disabled = !mine.some((x) => x < i);
    nxt.disabled = !mine.some((x) => x > i);
    if (i === 0) {
      coach.className = "coach";
      coach.innerHTML = `<p>Step through the game with <kbd>→</kbd> or click a move. Each move is rated, and when there was something better it's drawn as a green arrow.</p>`;
      return;
    }
    const m = review.moves[i - 1];
    const h = board.history[i - 1];
    board.cb.addMarker(MARK[m.cls], h.from);
    board.cb.addMarker(MARK[m.cls], h.to);
    const who = m.color === me ? "Your move" : "The bot's move";
    let better = "";
    if (m.bestSan && m.cls !== "best" && m.cls !== "book" && m.bestSan !== m.san) {
      try {
        const bm = new Chess(fens[i - 1]).move(m.bestSan);
        board.arrow(bm.from, bm.to, "good", false);
        better = ` Best was <b>${esc(moveNo(m.ply, m.color) + m.bestSan)}</b>.`;
      } catch {
        /* engine move no longer parses: skip the arrow */
      }
    }
    coach.className = `coach rv-c-${m.cls}`;
    coach.innerHTML = `<div class="coach-top">${badge(m.cls)}<p>${who} <b>${esc(moveNo(m.ply, m.color) + m.san)}</b> is ${CLASS_INFO[m.cls].article}.${better}</p><span class="coach-eval">${evalText(m.after)}</span></div>`;
  }

  const decorate: Decorate = (i) => {
    const m = review?.moves[i - 1];
    if (!m || !NOTABLE.includes(m.cls)) return null;
    return { cls: `rv-mv rv-${m.cls}`, html: badge(m.cls) };
  };

  return {
    decorate,
    stop() {
      if (stopped) return;
      stopped = true;
      for (const w of workers) w.terminate();
      board.offChange(draw);
      clearMarks();
      el.hidden = true;
      el.innerHTML = "";
      review = null;
      o.redrawMoves();
    },
  };
}
