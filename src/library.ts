// Opening library: browse, filter and add the built-in starter repertoires.
import { STARTERS, type Starter } from "./starters";
import { listLines, parsePgn } from "./tree";
import { data } from "./store";
import { addStarter, app, esc, pieceIcon, toast } from "./ui";
import { icon } from "./icons";

const lineCounts = new Map<string, number>();
function linesIn(s: Starter): number {
  if (!lineCounts.has(s.id)) {
    const root = parsePgn(s.pgn).root;
    lineCounts.set(s.id, listLines({ id: s.id, name: s.name, side: s.side, root, createdAt: 0 }).length);
  }
  return lineCounts.get(s.id)!;
}

let side: "all" | "w" | "b" = "all";
let query = "";
let tag = "";

export function renderLibrary() {
  const allTags = [...new Set(STARTERS.flatMap((s) => s.tags))].sort();
  app().innerHTML = `
  <a class="back" href="#/">${icon("chevronLeft")}Home</a>
  <h1>Opening library</h1>
  <p class="muted">${STARTERS.length} ready-made repertoires with notes. Add one, then train it or edit it to taste.</p>
  <div class="lib-controls">
    <div class="seg-btns" role="tablist">
      ${(["all", "w", "b"] as const).map((v) => `<button class="chip ${side === v ? "on" : ""}" data-side="${v}">${v === "all" ? "All" : v === "w" ? "As White" : "As Black"}</button>`).join("")}
    </div>
    <input id="lib-q" type="search" placeholder="Search openings, e.g. Sicilian, gambit" value="${esc(query)}" />
  </div>
  <div class="tag-row">${allTags.map((t) => `<button class="chip tag-chip ${tag === t ? "on" : ""}" data-tag="${esc(t)}">${esc(t)}</button>`).join("")}</div>
  <div class="cards" id="lib-cards"></div>`;

  const draw = () => {
    const q = query.trim().toLowerCase();
    const list = STARTERS.filter(
      (s) =>
        (side === "all" || s.side === side) &&
        (!tag || s.tags.includes(tag)) &&
        (!q || `${s.name} ${s.blurb} ${s.tags.join(" ")}`.toLowerCase().includes(q)),
    );
    const el = document.getElementById("lib-cards")!;
    el.innerHTML = list.length
      ? list
          .map((s) => {
            const added = data.repertoires.some((r) => r.id === s.id);
            return `<div class="card ${added ? "" : "ghost"}">
              <div class="card-top">${pieceIcon(s.side)}<span class="pill ${s.side}">${s.side === "w" ? "White" : "Black"}</span><span class="muted tiny lib-lines">${linesIn(s)} lines</span></div>
              <h3>${esc(s.name)}</h3>
              <p class="muted small">${esc(s.blurb)}</p>
              <div class="tag-row small-tags">${s.tags.map((t) => `<span class="mini-tag">${esc(t)}</span>`).join("")}</div>
              ${added ? `<a class="btn" href="#/rep/${s.id}">Added ✓ Open</a>` : `<button class="btn primary" data-add="${s.id}">Add to my repertoires</button>`}
            </div>`;
          })
          .join("")
      : `<p class="muted">No openings match. Try another search, or build your own from <a href="#/new">New</a>.</p>`;
    el.querySelectorAll<HTMLButtonElement>("[data-add]").forEach(
      (b) =>
        (b.onclick = () => {
          const rep = addStarter(b.dataset.add!);
          if (rep) toast(`Added ${rep.name}`, "good");
          draw();
        }),
    );
  };

  app().querySelectorAll<HTMLButtonElement>("[data-side]").forEach((b) => (b.onclick = () => { side = b.dataset.side as typeof side; renderLibrary(); }));
  app().querySelectorAll<HTMLButtonElement>("[data-tag]").forEach((b) => (b.onclick = () => { tag = tag === b.dataset.tag ? "" : b.dataset.tag!; renderLibrary(); }));
  const qEl = document.getElementById("lib-q") as HTMLInputElement;
  qEl.oninput = () => { query = qEl.value; draw(); };
  draw();
}
