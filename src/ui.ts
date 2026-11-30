import { data, progressOf, reconcile, save } from "./store";
import { listLines, parsePgn, uid, type Line, type Repertoire } from "./tree";
import { STARTERS } from "./starters";

export const app = () => document.getElementById("app")!;

export function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

export function go(hash: string) {
  location.hash = hash;
}

export function repById(id: string): Repertoire | undefined {
  return data.repertoires.find((r) => r.id === id);
}

export interface RepStats {
  lines: Line[];
  learned: Line[];
  fresh: Line[];
  due: Line[];
  nextDue: Date | null;
}

export function repStats(rep: Repertoire): RepStats {
  reconcile(rep);
  const lines = listLines(rep);
  const prog = progressOf(rep.id);
  const now = Date.now();
  const learned = lines.filter((l) => prog[l.id]);
  const fresh = lines.filter((l) => !prog[l.id]);
  const due = learned
    .filter((l) => prog[l.id].card.due.getTime() <= now)
    .sort((a, b) => prog[a.id].card.due.getTime() - prog[b.id].card.due.getTime());
  let nextDue: Date | null = null;
  for (const l of learned) {
    const d = prog[l.id].card.due;
    if (d.getTime() > now && (!nextDue || d < nextDue)) nextDue = d;
  }
  return { lines, learned, fresh, due, nextDue };
}

export function sideLabel(rep: Repertoire) {
  return rep.side === "w" ? "White" : "Black";
}

export function addStarter(id: string): Repertoire | null {
  const s = STARTERS.find((x) => x.id === id);
  if (!s || data.repertoires.some((r) => r.id === s.id)) return null;
  const rep: Repertoire = { id: s.id, name: s.name, side: s.side, root: parsePgn(s.pgn).root, createdAt: Date.now(), builtin: true };
  data.repertoires.push(rep);
  save();
  return rep;
}

export function createRepertoire(name: string, side: "w" | "b", pgn: string): { rep: Repertoire; warnings: string[]; games: number } {
  const res = pgn.trim() ? parsePgn(pgn) : { root: [], warnings: [], games: 0 };
  const rep: Repertoire = { id: uid(), name: name.trim() || "Untitled", side, root: res.root, createdAt: Date.now() };
  data.repertoires.push(rep);
  save();
  return { rep, warnings: res.warnings, games: res.games };
}

export function toast(msg: string, kind: "good" | "bad" | "info" = "info") {
  const el = document.createElement("div");
  el.className = `toast ${kind}`;
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.classList.add("show"), 10);
  setTimeout(() => {
    el.classList.remove("show");
    setTimeout(() => el.remove(), 300);
  }, 2800);
}

export function download(filename: string, text: string, type = "text/plain") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export function pieceIcon(side: "w" | "b") {
  return `<span class="side-dot ${side}" aria-hidden="true"></span>`;
}
