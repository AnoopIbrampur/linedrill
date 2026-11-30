import "./style.css";
import { data, exportJson, importJson, progressOf, relTime, save, streak, today } from "./store";
import { app, addStarter, createRepertoire, download, esc, go, repById, repStats, sideLabel, toast } from "./ui";
import { STARTERS, DEFAULT_STARTERS } from "./starters";
import { renderTrain, stopTraining, type Mode } from "./train";
import { renderEditor, stopEditor } from "./editor";
import { renderLibrary } from "./library";
import { renderPlay, stopPlay } from "./play";
import { bindCoverage, coverageHtml } from "./coveragePanel";
import { listLines, toPgn, countNodes } from "./tree";
import { fetchStudyPgn, setToken } from "./lichess";
import { icon, type IconName } from "./icons";
import { applyBoardTheme, BOARD_THEMES, PIECE_SETS, currentTheme, currentPieceSet } from "./themes";

applyBoardTheme();

// Seed the starter repertoires on first run.
if (!localStorage.getItem("linedrill:seeded")) {
  for (const id of DEFAULT_STARTERS) addStarter(id);
  localStorage.setItem("linedrill:seeded", "1");
}

const NAV: { href: string; label: string; ico: IconName; views: string[] }[] = [
  { href: "#/", label: "Repertoires", ico: "layers", views: ["home", "rep", "train", "edit"] },
  { href: "#/library", label: "Library", ico: "library", views: ["library"] },
  { href: "#/play", label: "Play", ico: "bot", views: ["play"] },
  { href: "#/new", label: "New", ico: "plusCircle", views: ["new"] },
  { href: "#/settings", label: "Settings", ico: "sliders", views: ["settings"] },
];
document.getElementById("nav")!.innerHTML = NAV.map((n) => `<a href="${n.href}">${icon(n.ico)}<span>${n.label}</span></a>`).join("");

function markNav(view: string) {
  document.querySelectorAll<HTMLAnchorElement>("#nav a").forEach((a, i) => {
    if (NAV[i].views.includes(view)) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
}

function home() {
  const reps = data.repertoires.map((r) => ({ r, s: repStats(r) }));
  const due = reps.reduce((n, x) => n + x.s.due.length, 0);
  const fresh = reps.reduce((n, x) => n + x.s.fresh.length, 0);
  const st = streak();
  const trainedToday = data.stats.days[today()] ?? 0;
  const missing = STARTERS.filter((s) => !data.repertoires.some((r) => r.id === s.id));
  // One clear next step: review what's due, else learn something new.
  const mostDue = [...reps].sort((a, b) => b.s.due.length - a.s.due.length)[0];
  const mostFresh = [...reps].sort((a, b) => b.s.fresh.length - a.s.fresh.length)[0];
  const cta = due
    ? `<a class="btn primary lg" href="#/train/${mostDue.r.id}/practice">${icon("practice")}Review ${mostDue.s.due.length} due in ${esc(mostDue.r.name)}</a>`
    : fresh
      ? `<a class="btn primary lg" href="#/train/${mostFresh.r.id}/learn">${icon("learn")}Learn a new ${esc(mostFresh.r.name)} line</a>`
      : `<a class="btn primary lg" href="#/library">${icon("library")}Pick an opening</a>`;
  app().innerHTML = `
  <section class="hero">
    <div>
      <h1>Know your openings cold.</h1>
      <p class="muted">Play every move yourself. Spaced repetition brings each line back right before you'd forget it.</p>
      <div class="hero-cta">${cta}</div>
    </div>
    <div class="kpis">
      <div class="kpi ${due ? "hot" : ""}"><b>${due}</b><span>due now</span></div>
      <div class="kpi"><b>${fresh}</b><span>new lines</span></div>
      <div class="kpi"><b>${st}</b><span>${st ? icon("flame") : ""}day streak</span></div>
      <div class="kpi"><b>${trainedToday}</b><span>lines today</span></div>
    </div>
  </section>
  <div class="section-head"><h2>Your repertoires</h2><a class="btn primary" href="#/new">${icon("plus")}New repertoire</a></div>
  <div class="cards">
    ${reps
      .map(({ r, s }) => {
        const pct = s.lines.length ? Math.round((s.learned.length / s.lines.length) * 100) : 0;
        return `<a class="card" href="#/rep/${r.id}">
          <div class="card-top"><span class="pill ${r.side}">${sideLabel(r)}</span>${s.due.length ? `<span class="due-badge">${s.due.length} due</span>` : ""}</div>
          <h3>${esc(r.name)}</h3>
          <div class="bar"><span style="width:${pct}%"></span></div>
          <p class="muted small">${s.learned.length}/${s.lines.length} lines learned${r.coverage ? ` · ${Math.round(r.coverage.score * 100)}% coverage` : ""}${r.arenaRating ? ` · Arena ${Math.round(r.arenaRating)}` : ""}</p>
        </a>`;
      })
      .join("")}
    ${!reps.length ? `<p class="muted">No repertoires yet. Create one or add some from the library below.</p>` : ""}
  </div>
  <a class="lib-banner" href="#/library">
    <div><span class="mode-ico learn">${icon("library")}</span><div><b>Opening library</b><span class="muted small">${STARTERS.length} ready-made repertoires · ${missing.length} not added yet</span></div></div>
    <span class="btn">Browse${icon("chevronRight")}</span>
  </a>
  <a class="lib-banner" href="#/play">
    <div><span class="mode-ico bot">${icon("bot")}</span><div><b>Play the bot</b><span class="muted small">Full games at ~600, ~1050 or ~1600 · opens with library lines</span></div></div>
    <span class="btn">Play${icon("chevronRight")}</span>
  </a>`;
}

function repPage(id: string) {
  const rep = repById(id);
  if (!rep) return go("#/");
  const s = repStats(rep);
  const prog = progressOf(rep.id);
  const gaps = Object.entries(rep.gaps ?? {}).sort((a, b) => b[1].games - a[1].games);
  const modes: { m: Mode; t: string; d: string; badge?: string; locked?: boolean }[] = [
    { m: "learn", t: "Learn", d: "New lines, with notes", badge: s.fresh.length ? `${s.fresh.length} new` : "" },
    { m: "practice", t: "Practice", d: "Spaced repetition", badge: s.due.length ? `${s.due.length} due` : s.nextDue ? relTime(s.nextDue) : "" },
    { m: "drill", t: "Drill", d: "Random reps, unscheduled" },
    { m: "trial", t: "Time Trial", d: "2 minutes, max score", badge: data.stats.timeTrialBest[rep.id] ? `best ${data.stats.timeTrialBest[rep.id]}` : "" },
    { m: "puzzles", t: "Puzzles", d: "Find your move, no history", badge: data.stats.puzzleBest[rep.id] ? `best streak ${data.stats.puzzleBest[rep.id]}` : "" },
    { m: "arena", t: "Arena", d: "Rated vs real-player moves", badge: s.learned.length >= 2 ? `${Math.round(rep.arenaRating ?? 950)}` : `${icon("lock")} learn 2 lines`, locked: s.learned.length < 2 },
  ];
  app().innerHTML = `
  <a class="back" href="#/">${icon("chevronLeft")}Repertoires</a>
  <div class="rep-head">
    <div>
      <h1>${esc(rep.name)} <span class="pill ${rep.side}">${sideLabel(rep)}</span></h1>
      <p class="muted">${s.lines.length} lines · ${countNodes(rep.root)} positions · ${s.learned.length} learned · ${s.due.length} due</p>
    </div>
    <div class="row gap">
      <a class="btn" href="#/edit/${rep.id}">${icon("pencil")}Edit moves</a>
      <details class="menu" id="rep-menu">
        <summary class="btn icon-btn" aria-label="More actions">${icon("more")}</summary>
        <div class="menu-pop">
          <button id="b-pgn">${icon("download")}Export PGN</button>
          <button id="b-rename">${icon("pencil")}Rename</button>
          <hr />
          <button class="danger" id="b-delete">${icon("trash")}Delete repertoire</button>
        </div>
      </details>
    </div>
  </div>
  <div class="modes">
    ${modes
      .map((x) => `<a class="mode ${x.locked ? "locked" : ""} ${x.m === "practice" && s.due.length ? "hot" : ""}" href="#/train/${rep.id}/${x.m}">
        <span class="mode-ico ${x.m}">${icon(x.m)}</span><b>${x.t}</b><span class="muted small">${x.d}</span>${x.badge ? `<span class="mode-badge">${x.badge}</span>` : ""}</a>`)
      .join("")}
  </div>
  ${gaps.length ? `<div class="section-head"><h2>Gaps found in Arena</h2><button class="btn" id="b-cleargaps">Clear</button></div>
  <p class="muted small">Moves real players made that your repertoire doesn't answer yet. Click to add a reply.</p>
  <div class="gaps">${gaps
    .map(([k, g]) => `<a class="gap-item" href="#/edit/${rep.id}/${encodeURIComponent(k)}"><code>${esc(k)}</code><span class="muted small">${g.games ? `${g.games.toLocaleString()} games` : ""}</span></a>`)
    .join("")}</div>` : ""}
  ${coverageHtml(rep)}
  <div class="section-head"><h2>Lines</h2></div>
  <div class="list-group"><table class="lines">
    <thead><tr><th>Line</th><th>Status</th><th>Reviews</th></tr></thead>
    <tbody>${s.lines
      .map((l) => {
        const p = prog[l.id];
        const status = !p ? `<span class="tag new">new</span>` : p.card.due.getTime() <= Date.now() ? `<span class="tag due">due</span>` : `<span class="tag ok">${relTime(p.card.due)}</span>`;
        const txt = l.nodes.map((n, i) => (i % 2 === 0 ? `${i / 2 + 1}.${n.san}` : n.san)).join(" ");
        return `<tr><td><a href="#/edit/${rep.id}/${encodeURIComponent(l.id)}"><code>${esc(txt)}</code></a></td><td>${status}</td><td>${p ? `${p.reviews}${p.lapses ? ` <span class="muted">(${p.lapses} lapses)</span>` : ""}` : "–"}</td></tr>`;
      })
      .join("")}</tbody>
  </table></div>
  ${!s.lines.length ? `<p class="muted">No lines yet. <a href="#/edit/${rep.id}">Add some moves</a>.</p>` : ""}`;
  document.getElementById("b-pgn")!.onclick = () => {
    (document.getElementById("rep-menu") as HTMLDetailsElement).open = false;
    download(`${rep.name.replace(/\W+/g, "_")}.pgn`, toPgn(rep));
  };
  document.getElementById("b-rename")!.onclick = () => {
    const n = prompt("New name", rep.name);
    if (n && n.trim()) { rep.name = n.trim(); save(); repPage(id); }
  };
  document.getElementById("b-delete")!.onclick = () => {
    if (!confirm(`Delete "${rep.name}" and all its progress? Export a backup first if unsure.`)) return;
    data.repertoires = data.repertoires.filter((r) => r.id !== rep.id);
    delete data.progress[rep.id];
    save();
    go("#/");
  };
  bindCoverage(rep, () => repPage(id));
  // Close the overflow menu on outside click or Escape.
  const menu = document.getElementById("rep-menu") as HTMLDetailsElement;
  const closeMenu = (e: Event) => {
    if (!document.body.contains(menu)) return document.removeEventListener("pointerdown", closeMenu);
    if (e instanceof KeyboardEvent ? e.key === "Escape" : !menu.contains(e.target as Node)) menu.open = false;
  };
  document.addEventListener("pointerdown", closeMenu);
  menu.addEventListener("keydown", closeMenu);
  const cg = document.getElementById("b-cleargaps");
  if (cg) cg.onclick = () => { rep.gaps = {}; save(); repPage(id); };
}

function newPage() {
  app().innerHTML = `
  <a class="back" href="#/">${icon("chevronLeft")}Repertoires</a>
  <h1>New repertoire</h1>
  <form id="f" class="form">
    <label class="lbl">Name</label>
    <input id="name" required placeholder="e.g. Sicilian Najdorf" />
    <label class="lbl">I play</label>
    <div class="seg">
      <label><input type="radio" name="side" value="w" checked /> White</label>
      <label><input type="radio" name="side" value="b" /> Black</label>
    </div>
    <label class="lbl">Start from</label>
    <div class="seg" id="src">
      <label><input type="radio" name="src" value="empty" checked /> Empty (build on the board)</label>
      <label><input type="radio" name="src" value="pgn" /> PGN</label>
      <label><input type="radio" name="src" value="lichess" /> Lichess study</label>
    </div>
    <div id="src-pgn" hidden>
      <textarea id="pgn" rows="8" placeholder="Paste PGN here. Variations in ( ) become separate lines, { comments } become notes."></textarea>
      <input type="file" id="file" accept=".pgn,.txt" />
    </div>
    <div id="src-lichess" hidden>
      <input id="study" placeholder="https://lichess.org/study/abcdEFGH" />
      <p class="muted tiny">Public or unlisted studies. All chapters are merged into one repertoire.</p>
    </div>
    <p id="err" class="err"></p>
    <button class="btn primary" type="submit" id="go">Create</button>
  </form>`;
  const $ = (id: string) => document.getElementById(id) as HTMLInputElement;
  const srcVal = () => (document.querySelector('input[name="src"]:checked') as HTMLInputElement).value;
  document.querySelectorAll('input[name="src"]').forEach((el) =>
    el.addEventListener("change", () => {
      $("src-pgn").hidden = srcVal() !== "pgn";
      $("src-lichess").hidden = srcVal() !== "lichess";
    }),
  );
  $("file").onchange = async () => {
    const f = $("file").files?.[0];
    if (f) ($("pgn") as unknown as HTMLTextAreaElement).value = await f.text();
  };
  (document.getElementById("f") as HTMLFormElement).onsubmit = async (e) => {
    e.preventDefault();
    const side = (document.querySelector('input[name="side"]:checked') as HTMLInputElement).value as "w" | "b";
    const err = $("err");
    err.textContent = "";
    let pgn = "";
    try {
      if (srcVal() === "pgn") pgn = ($("pgn") as unknown as HTMLTextAreaElement).value;
      if (srcVal() === "lichess") {
        $("go").disabled = true;
        $("go").textContent = "Fetching study…";
        pgn = await fetchStudyPgn($("study").value);
      }
      const { rep, warnings, games } = createRepertoire($("name").value, side, pgn);
      const n = listLines(rep).length;
      if (srcVal() !== "empty") toast(`Imported ${games} chapter/game(s), ${n} lines.${warnings.length ? ` ${warnings.length} warning(s): ${warnings[0]}` : ""}`, warnings.length ? "info" : "good");
      go(srcVal() === "empty" || !n ? `#/edit/${rep.id}` : `#/rep/${rep.id}`);
    } catch (ex) {
      err.textContent = (ex as Error).message;
      $("go").disabled = false;
      $("go").textContent = "Create";
    }
  };
}

function settingsPage() {
  const s = data.settings;
  app().innerHTML = `
  <a class="back" href="#/">${icon("chevronLeft")}Repertoires</a>
  <h1>Settings</h1>
  <h2>Board</h2>
  <div class="form board-settings">
    <div class="board-preview" id="bp" aria-hidden="true"></div>
    <span class="lbl" id="theme-lbl">Theme</span>
    <div class="theme-grid" role="radiogroup" aria-labelledby="theme-lbl">
      ${BOARD_THEMES.map((t) => `<button class="theme-swatch" role="radio" data-theme="${t.id}" aria-checked="${t.id === currentTheme().id}">
        <span class="sw" style="--l:${t.light};--d:${t.dark}"><i></i><i></i><i></i><i></i></span><span>${t.name}</span></button>`).join("")}
    </div>
    <span class="lbl" id="pieces-lbl">Pieces</span>
    <div class="seg-btns" role="radiogroup" aria-labelledby="pieces-lbl">
      ${PIECE_SETS.map((p) => `<button class="chip ${p.id === currentPieceSet() ? "on" : ""}" role="radio" aria-checked="${p.id === currentPieceSet()}" data-pieces="${p.id}">${p.name}</button>`).join("")}
    </div>
    <label class="check"><input id="premoves" type="checkbox" ${s.premoves !== false ? "checked" : ""}/> Premoves</label>
    <p class="muted tiny">Move a piece while the opponent is thinking and it plays the instant it's your turn. Right-click the board or press Esc to cancel.</p>
  </div>
  <h2>Training</h2>
  <div class="form">
    <label class="lbl">Lichess personal token (optional)</label>
    <input id="token" type="password" autocomplete="off" value="${esc(s.lichessToken ?? "")}" placeholder="lip_…" />
    <p class="muted tiny">The Lichess opening explorer now needs a login token. With one, Arena opponents play what real players choose at your rating, and gaps in your repertoire get logged.
    Create one at <a href="https://lichess.org/account/oauth/token/create?description=LineDrill" target="_blank" rel="noopener">lichess.org/account/oauth/token</a> with <b>no scopes ticked</b>. It stays in this browser only.</p>
    <label class="lbl">Opponent move delay: <span id="dv">${s.autoplayDelay}</span> ms</label>
    <input id="delay" type="range" min="0" max="1500" step="50" value="${s.autoplayDelay}" />
    <label class="check"><input id="sound" type="checkbox" ${s.sound ? "checked" : ""}/> Sounds</label>
    <button class="btn primary" id="save">Save</button>
  </div>
  <h2>Your data</h2>
  <p class="muted small">Everything is stored in this browser (localStorage). Export a backup to move devices or stay safe.</p>
  <div class="row gap">
    <button class="btn" id="exp">Export backup</button>
    <label class="btn">Import backup<input id="imp" type="file" accept=".json" hidden /></label>
    <button class="btn danger" id="wipe">Reset everything</button>
  </div>`;
  const $ = (id: string) => document.getElementById(id) as HTMLInputElement;
  // Board look: applied and saved on click, with a live preview.
  const preview = () => {
    const set = `${import.meta.env.BASE_URL}cm/pieces/${currentPieceSet()}.svg`;
    const rows = [["br", "bn", "bb", "bq", "bk", "bp"], ["wp", "wk", "wq", "wb", "wn", "wr"]];
    $("bp").innerHTML = rows
      .map((r, y) => r.map((p, x) => `<span class="${(x + y) % 2 ? "d" : "l"}"><svg viewBox="0 0 40 40"><use href="${set}#${p}"/></svg></span>`).join(""))
      .join("");
  };
  preview();
  document.querySelectorAll<HTMLButtonElement>("[data-theme]").forEach((b) => (b.onclick = () => {
    s.boardTheme = b.dataset.theme;
    save();
    applyBoardTheme();
    document.querySelectorAll("[data-theme]").forEach((x) => x.setAttribute("aria-checked", String(x === b)));
  }));
  document.querySelectorAll<HTMLButtonElement>("[data-pieces]").forEach((b) => (b.onclick = () => {
    s.pieceSet = b.dataset.pieces;
    save();
    document.querySelectorAll<HTMLButtonElement>("[data-pieces]").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-checked", String(x === b)); });
    preview();
  }));
  $("premoves").onchange = () => { s.premoves = $("premoves").checked; save(); };
  $("delay").oninput = () => ($("dv").textContent = $("delay").value);
  $("save").onclick = () => {
    setToken($("token").value);
    s.autoplayDelay = +$("delay").value;
    s.sound = $("sound").checked;
    save();
    toast("Saved", "good");
  };
  $("exp").onclick = () => download(`linedrill-backup-${today()}.json`, exportJson(), "application/json");
  $("imp").onchange = async () => {
    const f = $("imp").files?.[0];
    if (!f) return;
    try {
      importJson(await f.text());
      toast("Backup restored", "good");
      go("#/");
    } catch (e) {
      toast((e as Error).message, "bad");
    }
  };
  $("wipe").onclick = () => {
    if (!confirm("Delete all repertoires and progress from this browser? This can't be undone.")) return;
    localStorage.removeItem("linedrill:v1");
    localStorage.removeItem("linedrill:seeded");
    location.hash = "#/";
    location.reload();
  };
}

function route() {
  stopTraining();
  stopEditor();
  stopPlay();
  const parts = location.hash.replace(/^#\/?/, "").split("/");
  document.body.dataset.view = parts[0] || "home";
  markNav(parts[0] || "home");
  window.scrollTo(0, 0);
  const el = app();
  el.classList.remove("view-in");
  void el.offsetWidth; // restart the entrance fade
  el.classList.add("view-in");
  switch (parts[0]) {
    case "rep": return repPage(parts[1]);
    case "train": return renderTrain(parts[1], parts[2] as Mode);
    case "edit": return renderEditor(parts[1], parts[2] ? decodeURIComponent(parts[2]).split(" ").filter(Boolean) : undefined);
    case "new": return newPage();
    case "settings": return settingsPage();
    case "library": return renderLibrary();
    case "play": return renderPlay();
    default: return home();
  }
}

window.addEventListener("hashchange", route);
route();
