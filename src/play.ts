// Play a full game against the practice bot (three levels), on the side of opening training.
import type { Move } from "chess.js";
import { Board } from "./board";
import { data, save } from "./store";
import { app, esc } from "./ui";
import { icon } from "./icons";
import { sfx } from "./sfx";
import { mountGameUI, navHtml, navKey } from "./gameui";
import { LEVELS, levelInfo, type Level } from "./bot/engine";
import type { BotReply, BotRequest } from "./bot/worker";
import type { Side } from "./tree";

let cleanup: (() => void) | null = null;
export function stopPlay() {
  cleanup?.();
  cleanup = null;
}

type ColorPick = "w" | "b" | "random";
type Result = { score: 1 | 0 | 0.5; text: string };

const record = (lv: Level) => (data.stats.bot[lv] ??= { w: 0, l: 0, d: 0 });
const recordText = (lv: Level) => {
  const r = record(lv);
  return r.w + r.l + r.d ? `${r.w}W · ${r.l}L · ${r.d}D` : "No games yet";
};

export function renderPlay() {
  let level: Level = (LEVELS.some((l) => l.id === data.settings.botLevel) ? data.settings.botLevel : "beginner") as Level;
  let colorPick: ColorPick = data.settings.botColor ?? "w";

  app().innerHTML = `
  <div class="train play">
    <div class="board-col">
      <div class="player" id="pl-top"></div>
      <div id="board" class="board"></div>
      <div class="player" id="pl-bot"></div>
      ${navHtml()}
    </div>
    <aside class="panel">
      <h2>Play the bot</h2>
      <p class="muted small">A full game against the computer. It opens with lines from the library, so you can try your repertoire out.</p>
      <div id="status" class="status" aria-live="polite"></div>
      <div class="actions" id="actions">
        <button class="btn" id="b-undo">${icon("undo")}Takeback</button>
        <button class="btn" id="b-resign">${icon("flag")}Resign</button>
      </div>
      <div class="moves" id="moves" aria-label="Moves played"></div>
      <div class="bot-setup">
        <span class="lbl" id="lvl-lbl">Level</span>
        <div class="levels" role="radiogroup" aria-labelledby="lvl-lbl">
          ${LEVELS.map((l) => `<button class="level" role="radio" data-level="${l.id}" aria-checked="${l.id === level}">
            <span class="lv-top"><b>${l.name}</b><span class="lv-elo">~${l.elo}</span></span>
            <span class="muted small">${esc(l.blurb)}</span>
            <span class="muted tiny lv-rec" data-rec="${l.id}">${recordText(l.id)}</span>
          </button>`).join("")}
        </div>
        <span class="lbl" id="col-lbl">You play</span>
        <div class="seg-btns" role="radiogroup" aria-labelledby="col-lbl">
          ${(["w", "random", "b"] as ColorPick[]).map((c) => `<button class="chip ${c === colorPick ? "on" : ""}" role="radio" aria-checked="${c === colorPick}" data-color="${c}">${c === "w" ? "White" : c === "b" ? "Black" : "Random"}</button>`).join("")}
        </div>
        <button class="btn primary" id="b-new">${icon("rotate")}New game</button>
      </div>
      <p class="muted tiny keys"><kbd>←</kbd><kbd>→</kbd> step through moves · <kbd>F</kbd> flip · <kbd>Esc</kbd> cancel premove</p>
    </aside>
  </div>`;

  const $ = (id: string) => document.getElementById(id)!;
  const status = $("status");
  const board = new Board($("board"), "w");
  const worker = new Worker(new URL("./bot/worker.ts", import.meta.url), { type: "module" });

  // Game state. `gameId` and the request id guard against stale bot replies after a
  // takeback, a new game, or leaving the page while the bot is thinking.
  let me: Side = "w";
  let gameLevel: Level = level;
  let gameId = 0;
  let reqId = 0;
  let over: Result | null = null;
  let alive = true;

  const botName = () => `Bot · ${levelInfo(gameLevel).name} (~${levelInfo(gameLevel).elo})`;
  const redraw = mountGameUI(app(), board, (side) => (side === me ? "You" : botName()));

  const setStatus = (html: string) => (status.innerHTML = html);
  const updateButtons = () => {
    const userMoves = board.history.filter((h) => h.color === me).length;
    ($("b-undo") as HTMLButtonElement).disabled = userMoves === 0;
    ($("b-resign") as HTMLButtonElement).disabled = !!over || board.history.length === 0;
  };
  board.onChange(updateButtons);

  function gameOver(): Result | null {
    const c = board.chess;
    if (c.isCheckmate()) return c.turn() === me ? { score: 0, text: "Checkmate. The bot wins." } : { score: 1, text: "Checkmate. You win!" };
    if (c.isStalemate()) return { score: 0.5, text: "Draw by stalemate." };
    if (c.isInsufficientMaterial()) return { score: 0.5, text: "Draw: insufficient material." };
    if (c.isThreefoldRepetition()) return { score: 0.5, text: "Draw by threefold repetition." };
    if (c.isDrawByFiftyMoves()) return { score: 0.5, text: "Draw by the 50-move rule." };
    return null;
  }

  function finish(r: Result) {
    over = r;
    board.disableInput();
    board.cancelPremove();
    const rec = record(gameLevel);
    if (r.score === 1) rec.w++;
    else if (r.score === 0) rec.l++;
    else rec.d++;
    save();
    document.querySelector(`[data-rec="${gameLevel}"]`)!.textContent = recordText(gameLevel);
    if (r.score === 1) sfx.win();
    const cls = r.score === 1 ? "good" : r.score === 0 ? "bad" : "";
    setStatus(`<div class="big ${cls}">${r.score === 1 ? "You won" : r.score === 0 ? "You lost" : "Draw"}</div><p class="muted small">${esc(r.text)}</p>`);
    updateButtons();
  }

  const yourTurn = () => setStatus(`<div class="big">Your move</div><p class="muted small">You're ${me === "w" ? "White" : "Black"} against the ${levelInfo(gameLevel).name.toLowerCase()} bot.</p>`);

  function onUserMove(_mv: Move) {
    const r = gameOver();
    if (r) return finish(r);
    botTurn();
  }

  function botTurn() {
    setStatus(`<div class="big thinking">Bot is thinking<span class="dots"></span></div><p class="muted small">You can premove: drag a piece now and it plays the instant it's your turn.</p>`);
    const id = ++reqId;
    const g = gameId;
    const fen = board.fen;
    const started = Date.now();
    const onReply = (e: MessageEvent<BotReply>) => {
      if (e.data.kind !== "move" || e.data.id !== id) return;
      worker.removeEventListener("message", onReply);
      const san = e.data.san;
      // a beginner that answers instantly feels robotic: always "think" a little
      const wait = Math.max(0, 450 + Math.random() * 400 - (Date.now() - started));
      setTimeout(async () => {
        if (!alive || g !== gameId || id !== reqId || board.fen !== fen || !san) return;
        await board.play(san);
        if (!alive || g !== gameId) return;
            const r = gameOver();
        if (r) return finish(r);
        yourTurn();
        board.enableInput(me, onUserMove); // also fires a queued premove
      }, wait);
    };
    worker.addEventListener("message", onReply);
    worker.postMessage({ kind: "move", id, fen, level: gameLevel } satisfies BotRequest);
  }

  async function newGame() {
    gameId++;
    reqId++; // drop any pending reply
    over = null;
    gameLevel = level;
    me = colorPick === "random" ? (Math.random() < 0.5 ? "w" : "b") : colorPick;
    board.disableInput();
    await board.reset();
    await board.setOrientation(me);
    redraw();
    board.enableInput(me, onUserMove); // also lets you premove while the bot opens
    if (me === "w") yourTurn();
    else botTurn();
    updateButtons();
  }

  async function takeback() {
    if (!board.history.some((h) => h.color === me)) return;
    reqId++; // discard the reply the bot may be working on
    board.cancelPremove();
    // Undo back to the last position where it was your move.
    do await board.undo();
    while (board.turn() !== me);
    if (over) {
      // reopening a finished game: take the result back off the record
      const rec = record(gameLevel);
      if (over.score === 1) rec.w--;
      else if (over.score === 0) rec.l--;
      else rec.d--;
      save();
      document.querySelector(`[data-rec="${gameLevel}"]`)!.textContent = recordText(gameLevel);
      over = null;
    }
    yourTurn();
    board.enableInput(me, onUserMove);
    updateButtons();
  }

  $("b-new").onclick = () => {
    if (board.history.length && !over && !confirm("Abandon this game and start a new one?")) return;
    newGame();
  };
  $("b-undo").onclick = takeback;
  $("b-resign").onclick = () => {
    if (over || !board.history.length) return;
    if (!confirm("Resign this game?")) return;
    reqId++;
    finish({ score: 0, text: "You resigned." });
  };
  document.querySelectorAll<HTMLButtonElement>("[data-level]").forEach((b) => (b.onclick = () => {
    level = b.dataset.level as Level;
    data.settings.botLevel = level;
    save();
    document.querySelectorAll("[data-level]").forEach((x) => x.setAttribute("aria-checked", String(x === b)));
    // before the first move, switching level just restarts; mid-game it applies to the next game
    if (!board.history.filter((h) => h.color === me).length && !over) newGame();
  }));
  document.querySelectorAll<HTMLButtonElement>("[data-color]").forEach((b) => (b.onclick = () => {
    colorPick = b.dataset.color as ColorPick;
    data.settings.botColor = colorPick;
    save();
    document.querySelectorAll<HTMLButtonElement>("[data-color]").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-checked", String(x === b)); });
    if (!board.history.filter((h) => h.color === me).length && !over) newGame();
  }));

  // Esc only cancels a premove here: leaving a game by accident is worse than in training.
  const onKey = (e: KeyboardEvent) => {
    if ((e.target as HTMLElement).tagName === "INPUT") return;
    if (navKey(e, board)) return;
    if (e.key === "Escape") board.cancelPremove();
  };
  window.addEventListener("keydown", onKey);
  cleanup = () => {
    alive = false;
    window.removeEventListener("keydown", onKey);
    worker.terminate();
    board.destroy();
  };
  newGame();
}
