// Repertoire builder: play moves on the board to add them, annotate, prune, import more PGN.
import { Board } from "./board";
import { save } from "./store";
import { addMove, childrenAt, listLines, nodeAt, parsePgn, sideOfPly, type MoveNode } from "./tree";
import { app, esc, go, repById, sideLabel, toast } from "./ui";
import { Chess } from "chess.js";
import { icon } from "./icons";
import { navHtml, renderRows } from "./gameui";

const START_FEN = new Chess().fen();

let cleanup: (() => void) | null = null;
export function stopEditor() {
  cleanup?.();
  cleanup = null;
}

export function renderEditor(repId: string, startPath?: string[]) {
  stopEditor();
  const rep = repById(repId);
  if (!rep) return go("#/");
  // Walk the requested path; add missing moves (e.g. an Arena gap the user wants to answer).
  let path: string[] = [];
  // The line you've walked, so "forward" retraces it after going back (like chess.com analysis).
  let trail: string[] = [];
  if (startPath) {
    const c = new Chess();
    let siblings = rep.root;
    for (const san of startPath) {
      const n = addMove(siblings, c, san);
      if (!n) break;
      path.push(n.san);
      siblings = n.children;
    }
    save();
  }

  app().innerHTML = `
  <div class="train">
    <div class="board-col">
      <div id="board" class="board"></div>
      ${navHtml()}
    </div>
    <aside class="panel">
      <a class="back" href="#/rep/${rep.id}">${icon("chevronLeft")}${esc(rep.name)}</a>
      <h2>Edit repertoire <span class="pill ${rep.side}">${sideLabel(rep)}</span></h2>
      <p class="muted small">Play moves for both sides to add them. Your side should have one move per position; give the opponent as many replies as you want to prepare for.</p>
      <div class="moves" id="pathbar" aria-label="Moves"></div>
      <label class="lbl">Note on the last move</label>
      <textarea id="comment" rows="3" placeholder="Why this move? What's the plan?"></textarea>
      <div id="children"></div>
      <div class="row gap">
        <button class="btn danger" id="b-del">Delete this move & below</button>
      </div>
      <details class="more">
        <summary>Paste more PGN into this repertoire</summary>
        <textarea id="pgn" rows="5" placeholder="1. e4 e5 2. Nf3 (2. Bc4) Nc6 *"></textarea>
        <button class="btn" id="b-merge">Merge PGN</button>
      </details>
      <p class="muted tiny" id="count"></p>
    </aside>
  </div>`;

  const board = new Board(document.getElementById("board")!, rep.side);
  let orient = rep.side;
  const $ = (id: string) => document.getElementById(id)!;
  const comment = $("comment") as HTMLTextAreaElement;

  /** Move to a new path, keeping the trail when we're just stepping along it. */
  const goPath = (p: string[]) => {
    const onTrail = p.length <= trail.length && p.every((s, i) => s === trail[i]);
    if (!onTrail) trail = [...p];
    path = p;
    sync();
  };

  const sync = async () => {
    if (!(path.length <= trail.length && path.every((s, i) => s === trail[i]))) trail = [...path];
    const chess = new Chess();
    for (const s of path) chess.move(s);
    await board.reset(chess.fen());
    const last = nodeAt(rep, path);
    if (last) board.lastMove(last.from, last.to);
    const kids = childrenAt(rep, path) ?? [];
    for (const k of kids) board.arrow(k.from, k.to, sideOfPly(path.length) === rep.side ? "good" : "info");
    board.enableInput(board.turn(), (mv) => {
      const siblings = childrenAt(rep, path)!;
      const c = new Chess(nodeAt(rep, path)?.fen);
      if (!path.length) c.reset();
      const isUser = sideOfPly(path.length) === rep.side;
      const existed = siblings.some((s) => s.san === mv.san);
      if (isUser && !existed && siblings.length) {
        toast(`You already play ${siblings.map((s) => s.san).join("/")} here. Added ${mv.san} as an alternative.`, "info");
      }
      addMove(siblings, c, mv.san);
      save();
      goPath([...path, mv.san]);
    });
    render();
  };

  const render = () => {
    renderRows($("pathbar"), START_FEN, trail, path.length, (i) => goPath(trail.slice(0, i)), "Starting position. Play a move on the board.");
    const nav = (k: string) => document.querySelector(`.game-nav [data-nav="${k}"]`) as HTMLButtonElement;
    nav("first").disabled = nav("back").disabled = !path.length;
    nav("last").disabled = path.length >= trail.length;
    nav("forward").disabled = path.length >= trail.length && !(childrenAt(rep, path) ?? []).length;
    const last = nodeAt(rep, path);
    comment.value = last?.comment ?? "";
    comment.disabled = !last;
    ($("b-del") as HTMLButtonElement).disabled = !last;
    const kids = childrenAt(rep, path) ?? [];
    const whose = sideOfPly(path.length) === rep.side ? "Your move here" : "Opponent replies prepared";
    $("children").innerHTML = kids.length
      ? `<label class="lbl">${whose}</label><div class="kids">${kids
          .map((k) => `<button class="chip kid" data-san="${esc(k.san)}">${esc(k.san)}${k.comment ? icon("pencil", "has a note") : ""}</button>`)
          .join("")}</div>`
      : `<p class="muted small">${path.length ? "End of line. Play a move to extend it." : "Empty repertoire. Play the first move on the board."}</p>`;
    $("children").querySelectorAll<HTMLButtonElement>(".kid").forEach((b) => (b.onclick = () => goPath([...path, b.dataset.san!])));
    $("count").textContent = `${listLines(rep).length} trainable lines`;
  };

  comment.oninput = () => {
    const n = nodeAt(rep, path);
    if (!n) return;
    n.comment = comment.value.trim() || undefined;
    save();
  };
  const navTo = (what: string) => {
    if (what === "first") goPath([]);
    else if (what === "back" && path.length) goPath(path.slice(0, -1));
    else if (what === "last") goPath([...trail]);
    else if (what === "forward") {
      if (path.length < trail.length) goPath(trail.slice(0, path.length + 1));
      else { const k = childrenAt(rep, path); if (k?.length) goPath([...path, k[0].san]); }
    } else if (what === "flip") { orient = orient === "w" ? "b" : "w"; board.setOrientation(orient); }
  };
  document.querySelectorAll<HTMLButtonElement>(".game-nav [data-nav]").forEach((b) => (b.onclick = () => navTo(b.dataset.nav!)));
  $("b-del").onclick = () => {
    if (!path.length) return;
    const parent = childrenAt(rep, path.slice(0, -1))!;
    const idx = parent.findIndex((n: MoveNode) => n.san === path[path.length - 1]);
    if (idx >= 0 && confirm(`Delete ${path[path.length - 1]} and everything after it?`)) {
      parent.splice(idx, 1);
      save();
      trail = path.slice(0, -1);
      goPath(path.slice(0, -1));
    }
  };
  $("b-merge").onclick = () => {
    const ta = $("pgn") as HTMLTextAreaElement;
    try {
      const before = listLines(rep).length;
      const res = parsePgn(ta.value, rep.root);
      save();
      ta.value = "";
      toast(`Merged ${res.games} game(s): ${listLines(rep).length - before} new line(s).${res.warnings.length ? " " + res.warnings[0] : ""}`, res.warnings.length ? "info" : "good");
      sync();
    } catch (e) {
      toast((e as Error).message, "bad");
    }
  };
  const onKey = (e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement).tagName;
    if (tag === "TEXTAREA" || tag === "INPUT" || e.metaKey || e.ctrlKey || e.altKey) return;
    const map: Record<string, string> = { ArrowLeft: "back", ArrowRight: "forward", ArrowUp: "first", ArrowDown: "last", Home: "first", End: "last", f: "flip", F: "flip" };
    if (map[e.key]) { e.preventDefault(); navTo(map[e.key]); }
  };
  window.addEventListener("keydown", onKey);
  cleanup = () => { window.removeEventListener("keydown", onKey); board.destroy(); };
  sync();
}
