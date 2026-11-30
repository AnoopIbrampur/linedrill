// Training modes: learn, practice (FSRS), drill, time trial, arena.
import { Board } from "./board";
import { LineRunner, type Feedback } from "./trainer";
import { data, flagDue, grade, markLearned, nextIntervalText, ratingFor, relTime, save, Rating } from "./store";
import { app, esc, repById, repStats, go, sideLabel } from "./ui";
import { childrenAt, pickPuzzle, sideOfPly, type Line, type Repertoire, type MoveNode } from "./tree";
import { explorerMoves, hasExplorer, total, ExplorerAuthError } from "./lichess";
import { sfx } from "./sfx";
import { icon } from "./icons";
import { mountGameUI, navHtml, navKey } from "./gameui";

export type Mode = "learn" | "practice" | "drill" | "trial" | "puzzles" | "arena";

const MODE_INFO: Record<Mode, { title: string; sub: string }> = {
  learn: { title: "Learn", sub: "See each new line with notes, then play it from memory." },
  practice: { title: "Practice", sub: "Spaced repetition: lines come back right before you'd forget them." },
  drill: { title: "Drill", sub: "Random lines, no scheduling. Just reps." },
  trial: { title: "Time Trial", sub: "Two minutes. Every correct move scores. Mistakes cost 5 seconds." },
  puzzles: { title: "Puzzles", sub: "Dropped into a position from your repertoire with no move history. Find your moves." },
  arena: { title: "Arena", sub: "Rated games against the moves real players make at your level." },
};

let cleanup: (() => void) | null = null;
export function stopTraining() {
  cleanup?.();
  cleanup = null;
}

interface Ctx {
  rep: Repertoire;
  board: Board;
  status: HTMLElement;
  feed: HTMLElement;
  actions: HTMLElement;
  runner: LineRunner | null;
  alive: boolean;
}

function shell(rep: Repertoire, mode: Mode): Ctx {
  const info = MODE_INFO[mode];
  app().innerHTML = `
  <div class="train">
    <div class="board-col">
      <div class="player" id="pl-top"></div>
      <div id="board" class="board"></div>
      <div class="player" id="pl-bot"></div>
      ${navHtml()}
    </div>
    <aside class="panel">
      <a class="back" href="#/rep/${rep.id}">${icon("chevronLeft")}${esc(rep.name)}</a>
      <h2>${info.title} <span class="pill ${rep.side}">${sideLabel(rep)}</span></h2>
      <p class="muted small">${info.sub}</p>
      <div id="status" class="status"></div>
      <div id="actions" class="actions"></div>
      <div class="moves" id="moves" aria-label="Moves played"></div>
      <div id="feed" class="feed" aria-live="polite"></div>
      <p class="muted tiny keys"><kbd>←</kbd><kbd>→</kbd> step through moves · <kbd>H</kbd> hint · <kbd>F</kbd> flip · <kbd>Enter</kbd> next · <kbd>Esc</kbd> back</p>
    </aside>
  </div>`;
  const board = new Board(document.getElementById("board")!, rep.side);
  const ctx: Ctx = {
    rep,
    board,
    status: document.getElementById("status")!,
    feed: document.getElementById("feed")!,
    actions: document.getElementById("actions")!,
    runner: null,
    alive: true,
  };
  // Forward at the latest move shows the move you're supposed to play.
  board.onForwardAtLive = () => ctx.runner?.reveal();
  mountGameUI(app(), board, (side) => (side === rep.side ? "You" : "Opponent"));
  const onKey = (e: KeyboardEvent) => {
    if ((e.target as HTMLElement).tagName === "INPUT") return;
    if (navKey(e, board)) return;
    if (e.key === "h" || e.key === "H") ctx.runner?.hint();
    if (e.key === "Enter") (ctx.actions.querySelector("[data-primary]") as HTMLButtonElement | null)?.click();
    if (e.key === "Escape") go(`#/rep/${rep.id}`);
  };
  window.addEventListener("keydown", onKey);
  cleanup = () => {
    ctx.alive = false;
    ctx.runner?.abort();
    window.removeEventListener("keydown", onKey);
    board.destroy();
  };
  return ctx;
}

function say(ctx: Ctx, f: Feedback) {
  const el = document.createElement("div");
  el.className = `msg ${f.kind}`;
  el.textContent = f.text;
  ctx.feed.prepend(el);
  while (ctx.feed.children.length > 4) ctx.feed.lastElementChild!.remove();
}

function clearFeed(ctx: Ctx) {
  ctx.feed.innerHTML = "";
}

type Btn = { label: string; primary?: boolean; onClick: () => void; kind?: string };
function buttons(ctx: Ctx, btns: Btn[]) {
  ctx.actions.innerHTML = "";
  for (const b of btns) {
    const el = document.createElement("button");
    el.textContent = b.label;
    el.className = b.primary ? "btn primary" : `btn ${b.kind ?? ""}`;
    if (b.primary) el.dataset.primary = "1";
    el.onclick = b.onClick;
    ctx.actions.appendChild(el);
  }
}

function lineLabel(line: Line) {
  const parts: string[] = [];
  line.nodes.forEach((n, i) => {
    if (i % 2 === 0) parts.push(`${i / 2 + 1}.${n.san}`);
    else parts.push(n.san);
  });
  return parts.join(" ");
}

function runLine(
  ctx: Ctx,
  line: Line,
  opts: { guided?: boolean; onCorrect?: () => void; onMistake?: () => void; fromPly?: number; maxUserMoves?: number } = {},
) {
  ctx.runner?.abort();
  const r = new LineRunner({
    board: ctx.board,
    rep: ctx.rep,
    line,
    guided: opts.guided,
    delay: data.settings.autoplayDelay,
    onFeedback: (f) => say(ctx, f),
    onCorrect: opts.onCorrect,
    onMistake: opts.onMistake,
    fromPly: opts.fromPly,
    maxUserMoves: opts.maxUserMoves,
  });
  ctx.runner = r;
  r.start();
  return r.done;
}

const hintBtn = (ctx: Ctx): Btn => ({ label: "Hint", onClick: () => ctx.runner?.hint() });

// ---------------- Learn ----------------
async function learn(ctx: Ctx) {
  const queue = repStats(ctx.rep).fresh;
  const total = queue.length;
  if (!total) {
    ctx.status.innerHTML = `<div class="big">${icon("checkCircle")} All lines learned</div>`;
    return buttons(ctx, [
      { label: "Practice due lines", primary: true, onClick: () => go(`#/train/${ctx.rep.id}/practice`) },
      { label: "Drill", onClick: () => go(`#/train/${ctx.rep.id}/drill`) },
    ]);
  }
  let i = 0;
  const next = async () => {
    if (!ctx.alive) return;
    if (i >= queue.length) return learn(ctx);
    const line = queue[i];
    clearFeed(ctx);
    ctx.status.innerHTML = `<div class="row"><span>New line ${i + 1} of ${total}</span><span class="muted">Step 1 · watch & copy</span></div><div class="line-text">${esc(lineLabel(line))}</div>`;
    buttons(ctx, [{ label: "Skip line", onClick: () => { i++; next(); } }]);
    const r1 = await runLine(ctx, line, { guided: true });
    if (r1.aborted || !ctx.alive) return;
    clearFeed(ctx);
    say(ctx, { kind: "info", text: "Now play the same line from memory." });
    ctx.status.querySelector(".muted")!.textContent = "Step 2 · from memory";
    ctx.status.querySelector(".line-text")?.remove();
    buttons(ctx, [hintBtn(ctx)]);
    const r2 = await runLine(ctx, line);
    if (r2.aborted || !ctx.alive) return;
    markLearned(ctx.rep.id, line.id, r2.mistakes + r2.hints);
    sfx.win();
    say(ctx, {
      kind: r2.mistakes ? "info" : "good",
      text: `${r2.mistakes ? `Learned with ${r2.mistakes} mistake${r2.mistakes > 1 ? "s" : ""}.` : "Learned cleanly."} First review ${nextIntervalText(ctx.rep.id, line.id)}.`,
    });
    i++;
    buttons(ctx, [
      { label: i < queue.length ? "Next line" : "Finish", primary: true, onClick: next },
      { label: "Replay line", onClick: () => { i--; next(); } },
    ]);
  };
  next();
}

// ---------------- Practice (FSRS) ----------------
async function practice(ctx: Ctx) {
  let done = 0;
  let clean = 0;
  const next = async () => {
    if (!ctx.alive) return;
    const st = repStats(ctx.rep);
    const line = st.due[0];
    if (!line) {
      clearFeed(ctx);
      ctx.status.innerHTML = done
        ? `<div class="big">Session done</div><p>${done} line${done > 1 ? "s" : ""} reviewed, ${clean} clean.</p><p class="muted">${st.nextDue ? `Next review ${relTime(st.nextDue)}.` : ""}</p>`
        : `<div class="big">Nothing due</div><p class="muted">${st.learned.length ? `Next review ${st.nextDue ? relTime(st.nextDue) : "soon"}.` : "Learn some lines first."}</p>`;
      const btns: Btn[] = [];
      if (st.fresh.length) btns.push({ label: `Learn new lines (${st.fresh.length})`, primary: true, onClick: () => go(`#/train/${ctx.rep.id}/learn`) });
      if (st.learned.length) btns.push({ label: "Drill anyway", primary: !st.fresh.length, onClick: () => go(`#/train/${ctx.rep.id}/drill`) });
      return buttons(ctx, btns);
    }
    clearFeed(ctx);
    ctx.status.innerHTML = `<div class="row"><span><b>${st.due.length}</b> due</span><span class="muted">${done} reviewed</span></div>`;
    buttons(ctx, [hintBtn(ctx)]);
    const r = await runLine(ctx, line);
    if (r.aborted || !ctx.alive) return;
    const rating = ratingFor(r.mistakes, r.hints, r.seconds / Math.max(1, r.userMoves));
    grade(ctx.rep.id, line.id, rating);
    done++;
    if (rating !== Rating.Again) clean++;
    const label = { [Rating.Again]: "Again", [Rating.Hard]: "Hard", [Rating.Good]: "Good", [Rating.Easy]: "Easy" }[rating as 1 | 2 | 3 | 4];
    if (rating !== Rating.Again) sfx.win();
    say(ctx, { kind: rating === Rating.Again ? "bad" : "good", text: `${label}. Back ${nextIntervalText(ctx.rep.id, line.id)}.` });
    buttons(ctx, [{ label: "Next", primary: true, onClick: next }]);
  };
  next();
}

// ---------------- Drill ----------------
function pickRandom(lines: Line[], lastId?: string) {
  if (lines.length === 1) return lines[0];
  let l: Line;
  do l = lines[Math.floor(Math.random() * lines.length)];
  while (l.id === lastId);
  return l;
}

async function drill(ctx: Ctx) {
  const st = repStats(ctx.rep);
  const pool = st.learned.length >= 2 ? st.learned : st.lines;
  if (!pool.length) {
    ctx.status.innerHTML = `<div class="big">No lines yet</div>`;
    return buttons(ctx, [{ label: "Add moves", primary: true, onClick: () => go(`#/edit/${ctx.rep.id}`) }]);
  }
  let streak = 0, best = 0, count = 0, last: string | undefined;
  const next = async () => {
    if (!ctx.alive) return;
    const line = pickRandom(pool, last);
    last = line.id;
    clearFeed(ctx);
    ctx.status.innerHTML = `<div class="row"><span>Clean streak <b>${streak}</b></span><span class="muted">best ${best} · ${count} done</span></div><p class="muted tiny">${pool === st.learned ? "Drawing from your learned lines." : "Drawing from all lines."}</p>`;
    buttons(ctx, [hintBtn(ctx), { label: "Skip", onClick: next }]);
    const r = await runLine(ctx, line);
    if (r.aborted || !ctx.alive) return;
    count++;
    if (r.mistakes || r.hints) streak = 0;
    else { streak++; best = Math.max(best, streak); sfx.win(); }
    say(ctx, { kind: r.mistakes ? "bad" : "good", text: r.mistakes ? `${r.mistakes} mistake${r.mistakes > 1 ? "s" : ""}. Streak reset.` : `Clean! Streak ${streak}.` });
    buttons(ctx, [{ label: "Next line", primary: true, onClick: next }]);
  };
  next();
}

// ---------------- Time Trial ----------------
async function trial(ctx: Ctx) {
  const st = repStats(ctx.rep);
  const pool = st.learned.length >= 2 ? st.learned : st.lines;
  const best = data.stats.timeTrialBest[ctx.rep.id] ?? 0;
  clearFeed(ctx);
  ctx.status.innerHTML = `<div class="big">Ready?</div><p>Best score: <b>${best}</b></p>`;
  if (!pool.length) return;
  buttons(ctx, [{ label: "Start (2:00)", primary: true, onClick: () => run() }]);

  const run = () => {
    let score = 0, timeLeft = 120, mistakes = 0, last: string | undefined, over = false;
    const draw = () => {
      const m = Math.max(0, Math.floor(timeLeft / 60)), s = Math.max(0, Math.floor(timeLeft % 60));
      ctx.status.innerHTML = `<div class="row trial"><span class="clock ${timeLeft < 15 ? "low" : ""}">${m}:${String(s).padStart(2, "0")}</span><span class="score">${score}</span></div>`;
    };
    const tick = setInterval(() => {
      if (!ctx.alive) return clearInterval(tick);
      timeLeft -= 0.25;
      draw();
      if (timeLeft <= 0) end();
    }, 250);
    const end = () => {
      if (over) return;
      over = true;
      clearInterval(tick);
      ctx.runner?.abort();
      ctx.board.disableInput();
      const prev = data.stats.timeTrialBest[ctx.rep.id] ?? 0;
      const record = score > prev;
      if (record) { data.stats.timeTrialBest[ctx.rep.id] = score; save(); sfx.win(); }
      clearFeed(ctx);
      ctx.status.innerHTML = `<div class="big">${score} points</div><p>${record ? `${icon("award")} New best!` : `Best: ${prev}`} · ${mistakes} mistake${mistakes === 1 ? "" : "s"}</p>`;
      buttons(ctx, [{ label: "Play again", primary: true, onClick: run }]);
    };
    const nextLine = async () => {
      while (!over && ctx.alive) {
        const line = pickRandom(pool, last);
        last = line.id;
        const r = await runLine(ctx, line, {
          onCorrect: () => { score++; draw(); },
          onMistake: () => { mistakes++; timeLeft -= 5; draw(); },
        });
        if (r.aborted) return;
      }
    };
    clearFeed(ctx);
    buttons(ctx, [{ label: "Give up", onClick: end }]);
    draw();
    nextLine();
  };
}

// ---------------- Puzzles ----------------
async function puzzles(ctx: Ctx) {
  const st = repStats(ctx.rep);
  const pool = st.learned.length ? st.learned : st.lines;
  if (!pool.length) {
    ctx.status.innerHTML = `<div class="big">No lines yet</div>`;
    return buttons(ctx, [{ label: "Add moves", primary: true, onClick: () => go(`#/edit/${ctx.rep.id}`) }]);
  }
  let streak = 0, solved = 0, tried = 0, last: string | undefined;
  const best = () => data.stats.puzzleBest[ctx.rep.id] ?? 0;
  const next = async () => {
    if (!ctx.alive) return;
    const line = pickRandom(pool, last);
    last = line.id;
    const p = pickPuzzle(line, ctx.rep.side);
    let gaveUp = false;
    clearFeed(ctx);
    ctx.status.innerHTML = `<div class="row"><span>Streak <b>${streak}</b></span><span class="muted">best ${best()} · ${solved}/${tried} solved</span></div>
      <p class="small">${sideLabel(ctx.rep)} to move. Find ${p.userMoves > 1 ? `your next ${p.userMoves} moves` : "your move"}.</p>
      <p class="muted tiny">${pool === st.learned ? "From your learned lines." : "From all lines (learn some to focus here)."}</p>`;
    buttons(ctx, [
      hintBtn(ctx),
      { label: "Show answer", onClick: () => { gaveUp = true; ctx.runner?.hint(); ctx.runner?.hint(); } },
    ]);
    const r = await runLine(ctx, line, { fromPly: p.fromPly, maxUserMoves: p.userMoves });
    if (r.aborted || !ctx.alive) return;
    tried++;
    const whole = line.nodes.map((n, i) => (i % 2 === 0 ? `${i / 2 + 1}.${n.san}` : n.san)).join(" ");
    say(ctx, { kind: "info", text: `From: ${whole}` });
    const clean = !r.mistakes && !r.hints && !gaveUp;
    if (clean) {
      solved++;
      streak++;
      if (streak > best()) { data.stats.puzzleBest[ctx.rep.id] = streak; save(); }
      sfx.win();
      say(ctx, { kind: "good", text: `Solved! Streak ${streak}.` });
    } else {
      streak = 0;
      const flagged = flagDue(ctx.rep.id, line.id);
      say(ctx, { kind: "bad", text: `Not clean, so the streak resets.${flagged ? " This line is now due in Practice." : ""}` });
    }
    buttons(ctx, [{ label: "Next puzzle", primary: true, onClick: next }]);
  };
  next();
}

// ---------------- Arena ----------------
function expected(rating: number, opp: number) {
  return 1 / (1 + Math.pow(10, (opp - rating) / 400));
}

async function arena(ctx: Ctx) {
  const st = repStats(ctx.rep);
  if (st.learned.length < 2) {
    ctx.status.innerHTML = `<div class="big">${icon("lock")} Locked</div><p>Learn at least 2 lines of this repertoire to unlock Arena.</p>`;
    return buttons(ctx, [{ label: "Learn lines", primary: true, onClick: () => go(`#/train/${ctx.rep.id}/learn`) }]);
  }
  ctx.rep.arenaRating ??= 950;
  const live = hasExplorer();
  const intro = () => {
    clearFeed(ctx);
    ctx.status.innerHTML = `<div class="big">${Math.round(ctx.rep.arenaRating!)}</div><p class="muted">Arena rating for this repertoire</p>
      <p class="small">${live
        ? "Opponents play what real Lichess players choose at your rating. If they leave your repertoire, you survived: that's a win, and the gap gets logged so you can add it."
        : "Opponent replies come from your repertoire only. Add a Lichess token in Settings to face the moves real players make at your rating."}</p>
      <p class="small">One wrong move loses the game.</p>`;
    buttons(ctx, [{ label: "Play", primary: true, onClick: game }, ...(live ? [] : [{ label: "Settings", onClick: () => go("#/settings") }])]);
  };

  const game = async () => {
    const board = ctx.board;
    const rep = ctx.rep;
    clearFeed(ctx);
    await board.reset();
    await board.setOrientation(rep.side);
    const rating = rep.arenaRating!;
    const opp = Math.round(rating + (Math.random() * 300 - 150));
    ctx.status.innerHTML = `<div class="row"><span>You <b>${Math.round(rating)}</b></span><span>Opponent <b>${opp}</b></span></div>`;
    buttons(ctx, [{ label: "Resign", onClick: () => finish(0, "You resigned.") }]);
    const path: string[] = [];
    let ply = 0, over = false, explorerWarned = false;

    const finish = (score: 0 | 1, why: string) => {
      if (over) return;
      over = true;
      board.disableInput();
      const k = 24;
      const delta = k * (score - expected(rating, opp));
      rep.arenaRating = Math.max(100, rating + delta);
      save();
      if (score) sfx.win(); else sfx.wrong();
      say(ctx, { kind: score ? "good" : "bad", text: `${score ? "Win" : "Loss"} (${delta >= 0 ? "+" : ""}${Math.round(delta)}). ${why}` });
      ctx.status.innerHTML = `<div class="row"><span>Rating <b>${Math.round(rep.arenaRating)}</b></span><span class="${delta >= 0 ? "up" : "down"}">${icon(delta >= 0 ? "arrowUp" : "arrowDown")} ${Math.abs(Math.round(delta))}</span></div>`;
      buttons(ctx, [{ label: "Play again", primary: true, onClick: game }, { label: "Back", onClick: intro }]);
    };

    const oppMove = async () => {
      if (over || !ctx.alive) return;
      const options = childrenAt(rep, path) ?? [];
      let choice: { san: string; inBook: MoveNode | undefined; games?: number } | null = null;
      if (live) {
        try {
          const moves = (await explorerMoves(board.fen, rating)).filter((m) => total(m) > 0);
          const sum = moves.reduce((s, m) => s + total(m), 0);
          if (moves.length && sum >= 20) {
            let r = Math.random() * sum;
            const pick = moves.find((m) => (r -= total(m)) <= 0) ?? moves[0];
            choice = { san: pick.san, inBook: options.find((o) => o.san === pick.san), games: total(pick) };
          }
        } catch (e) {
          if (!explorerWarned) {
            explorerWarned = true;
            say(ctx, { kind: "info", text: e instanceof ExplorerAuthError ? "Lichess explorer rejected the token; using repertoire replies." : `Explorer unavailable (${(e as Error).message}); using repertoire replies.` });
          }
        }
      }
      if (!choice) {
        if (!options.length) return finish(1, "You reached the end of your prepared line.");
        const pick = options[Math.floor(Math.random() * options.length)];
        choice = { san: pick.san, inBook: pick };
      }
      await new Promise((r) => setTimeout(r, data.settings.autoplayDelay ?? 450));
      if (over || !ctx.alive) return;
      const mv = await board.play(choice.san);
      sfx.move();
      if (!mv) return finish(1, "Opponent got lost.");
      if (!choice.inBook) {
        // real players left the repertoire: log the gap
        rep.gaps ??= {};
        const key = [...path, mv.san].join(" ");
        const fenBefore = (() => { board.chess.undo(); const f = board.fen; board.chess.move(mv.san); return f; })();
        rep.gaps[key] = { fen: fenBefore, path: [...path], san: mv.san, games: choice.games ?? 0 };
        save();
        return finish(1, `Opponent played ${mv.san}, which isn't in your repertoire yet. Logged as a gap to fill.`);
      }
      if (choice.inBook.comment) say(ctx, { kind: "note", text: choice.inBook.comment });
      path.push(mv.san);
      ply++;
      userTurn();
    };

    const userTurn = () => {
      if (over || !ctx.alive) return;
      const options = childrenAt(rep, path) ?? [];
      if (!options.length) return finish(1, "You played your whole prepared line.");
      board.enableInput(rep.side, async (mv) => {
        board.disableInput();
        const hit = options.find((o) => o.san === mv.san);
        if (!hit) {
          board.flashWrong(mv.to);
          await new Promise((r) => setTimeout(r, 350));
          await board.undo();
          const correct = options[0];
          board.arrow(correct.from, correct.to, "bad");
          return finish(0, `${mv.san} isn't your repertoire move. You prepared ${options.map((o) => o.san).join(" / ")}.`);
        }
        sfx.move();
        board.lastMove(hit.from, hit.to);
        if (hit.comment) say(ctx, { kind: "good", text: `${hit.san}. ${hit.comment}` });
        path.push(mv.san);
        ply++;
        oppMove();
      });
    };

    if (sideOfPly(ply) === rep.side) userTurn();
    else oppMove();
  };
  intro();
}

export function renderTrain(repId: string, mode: Mode) {
  stopTraining();
  const rep = repById(repId);
  if (!rep) return go("#/");
  const ctx = shell(rep, mode);
  ({ learn, practice, drill, trial, puzzles, arena })[mode](ctx);
}
