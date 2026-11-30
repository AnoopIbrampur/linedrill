// Coverage panel on the repertoire page.
import { computeCoverage } from "./coverage";
import { bucketFor, explorerMoves, hasExplorer, total, ExplorerAuthError } from "./lichess";
import { save } from "./store";
import { esc } from "./ui";
import type { Repertoire } from "./tree";
import { icon } from "./icons";

const RATINGS = [1000, 1200, 1400, 1600, 1800, 2000, 2200, 2500];
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function pct(x: number) {
  return `${+(x * 100).toFixed(1)}%`; // 60 -> "60%", 12.345 -> "12.3%"
}

function gapPath(path: string[], san: string) {
  const all = [...path, san];
  return all.map((s, i) => (i % 2 === 0 ? `${i / 2 + 1}.${s}` : s)).join(" "); // paths start from the initial position
}

export function coverageHtml(rep: Repertoire): string {
  const c = rep.coverage;
  const defaultRating = c?.rating ?? bucketFor(rep.arenaRating ?? 1600);
  const controls = hasExplorer()
    ? `<div class="row gap">
        <label class="small muted" for="cov-rating">Opponents rated</label>
        <select id="cov-rating">${RATINGS.map((r) => `<option value="${r}" ${r === defaultRating ? "selected" : ""}>${r}</option>`).join("")}</select>
        <button class="btn ${c ? "" : "primary"}" id="cov-run">${c ? "Recalculate" : "Calculate coverage"}</button>
        <span class="muted small" id="cov-progress"></span>
      </div>`
    : `<p class="small">Coverage uses the Lichess opening explorer, which needs a free personal token. <a href="#/settings">Add one in Settings</a> (no scopes needed).</p>`;
  const sc = c ? Math.round(c.score * 1000) / 1000 : 0; // avoid 0.7+0.2+0.1 < 1 float noise
  const result = c
    ? `<div class="cov-result">
        <div class="cov-score ${sc >= 0.8 ? "good" : sc >= 0.6 ? "ok" : "low"}">${pct(c.score)}</div>
        <div><p>of games at <b>${c.rating}</b> stay inside your prep until your line ends.</p>
        <p class="muted tiny">Checked ${c.positions} positions on ${new Date(c.at).toLocaleDateString()}. Edits since then aren't reflected until you recalculate.</p></div>
      </div>
      ${c.gaps.length ? `<p class="small muted">Gaps you'll face most often. Click one to add your reply.</p>
      <div class="gaps">${c.gaps
        .map((g) => `<a class="gap-item" href="#/edit/${rep.id}/${encodeURIComponent([...g.path, g.san].join(" "))}"><code>${esc(gapPath(g.path, g.san))}</code><span class="muted small">${pct(g.reach)} of games</span></a>`)
        .join("")}</div>` : `<p class="small">${icon("target")} No gaps above the minimum game count.</p>`}`
    : "";
  return `<div class="section-head"><h2>Coverage</h2></div>
  <div class="cov-box">${controls}${result}</div>`;
}

export function bindCoverage(rep: Repertoire, rerender: () => void) {
  const btn = document.getElementById("cov-run") as HTMLButtonElement | null;
  if (!btn) return;
  btn.onclick = async () => {
    const rating = +(document.getElementById("cov-rating") as HTMLSelectElement).value;
    const prog = document.getElementById("cov-progress")!;
    btn.disabled = true;
    try {
      const res = await computeCoverage(
        rep,
        async (fen) => {
          for (let attempt = 0; ; attempt++) {
            try {
              return (await explorerMoves(fen, rating)).map((m) => ({ san: m.san, games: total(m) }));
            } catch (e) {
              if (e instanceof ExplorerAuthError || attempt >= 1 || !/rate limit/i.test((e as Error).message)) throw e;
              prog.textContent = "Lichess rate limit: waiting 60 s…";
              await wait(60_000);
            }
          }
        },
        { onProgress: (d, t) => (prog.textContent = `Checking positions… ${d}/${t}`) },
      );
      rep.coverage = { score: res.score, rating, at: Date.now(), positions: res.positions, gaps: res.gaps.slice(0, 15) };
      save();
      rerender();
    } catch (e) {
      prog.textContent = e instanceof ExplorerAuthError ? "Lichess rejected the token. Check it in Settings." : `Failed: ${(e as Error).message}`;
      btn.disabled = false;
    }
  };
}
