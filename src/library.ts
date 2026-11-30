// Opening library: browse, filter and add the built-in starter repertoires.
import { STARTERS, type Starter } from "./starters";
import { listLines, parsePgn } from "./tree";
import { data } from "./store";
import { addStarter, app, esc, toast } from "./ui";
import { icon } from "./icons";

const lineCounts = new Map<string, number>();
function linesIn(s: Starter): number {
  if (!lineCounts.has(s.id)) {
    const root = parsePgn(s.pgn).root;
    lineCounts.set(s.id, listLines({ id: s.id, name: s.name, side: s.side, root, createdAt: 0 }).length);
  }
  return lineCounts.get(s.id)!;
}

/** Lowercase and strip accents so "grunfeld" finds "Grünfeld" and "reti" finds "Réti". */
const fold = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

let side: "all" | "w" | "b" = "all";
let query = "";
let tag = "";

export function renderLibrary() {
  const allTags = [...new Set(STARTERS.flatMap((s) => s.tags))].sort();
  app().innerHTML = `
  <a class="back" href="#/">${icon("chevronLeft")}Repertoires</a>
  <h1>Opening library</h1>
  <p class="muted">${STARTERS.length} ready-made repertoires with notes. Add one, then train it or edit it to taste.</p>
  <div class="lib-controls">
    <div class="seg-btns" role="group" aria-label="Side">
      ${(["all", "w", "b"] as const).map((v) => `<button class="chip ${side === v ? "on" : ""}" aria-pressed="${side === v}" data-side="${v}">${v === "all" ? "All" : v === "w" ? "As White" : "As Black"}</button>`).join("")}
    </div>
    <label class="search">${icon("search")}<input id="lib-q" type="search" aria-label="Search openings" placeholder="Search: Sicilian, gambit, 1.d4…" value="${esc(query)}" /></label>
    <span class="muted small" id="lib-count" aria-live="polite"></span>
  </div>
  <div class="tag-row lib-tags" role="group" aria-label="Filter by tag">${allTags.map((t) => `<button class="chip tag-chip ${tag === t ? "on" : ""}" aria-pressed="${tag === t}" data-tag="${esc(t)}">${esc(t)}</button>`).join("")}</div>
  <div class="cards" id="lib-cards"></div>`;

  const draw = () => {
    const q = fold(query.trim());
    const list = STARTERS.filter(
      (s) =>
        (side === "all" || s.side === side) &&
        (!tag || s.tags.includes(tag)) &&
        (!q || fold(`${s.name} ${s.blurb} ${s.tags.join(" ")}`).includes(q)),
    );
    const el = document.getElementById("lib-cards")!;
    document.getElementById("lib-count")!.textContent = `${list.length} of ${STARTERS.length}`;
    el.innerHTML = list.length
      ? list
          .map((s) => {
            const added = data.repertoires.some((r) => r.id === s.id);
            return `<div class="card ${added ? "" : "ghost"}">
              <div class="card-top"><span class="pill ${s.side}">${s.side === "w" ? "White" : "Black"}</span><span class="muted tiny lib-lines">${linesIn(s)} lines</span></div>
              <h3>${esc(s.name)}</h3>
              <p class="muted small">${esc(s.blurb)}</p>
              <div class="tag-row small-tags">${s.tags.map((t) => `<span class="mini-tag">${esc(t)}</span>`).join("")}</div>
              ${added ? `<a class="btn" href="#/rep/${s.id}">${icon("check")}Added · Open</a>` : `<button class="btn" data-add="${s.id}">${icon("plus")}Add to my repertoires</button>`}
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
