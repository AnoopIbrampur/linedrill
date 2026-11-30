// Lichess: study import (public, no auth) + opening explorer (requires a personal token).
import { data, save } from "./store";

export function studyIdFrom(input: string): { study: string; chapter?: string } | null {
  const s = input.trim();
  const m = s.match(/lichess\.org\/study\/([A-Za-z0-9]{8})(?:\/([A-Za-z0-9]{8}))?/);
  if (m) return { study: m[1], chapter: m[2] };
  if (/^[A-Za-z0-9]{8}$/.test(s)) return { study: s };
  return null;
}

export async function fetchStudyPgn(input: string): Promise<string> {
  const id = studyIdFrom(input);
  if (!id) throw new Error("That doesn't look like a Lichess study link.");
  const url = id.chapter
    ? `https://lichess.org/api/study/${id.study}/${id.chapter}.pgn?comments=true&variations=true&clocks=false`
    : `https://lichess.org/api/study/${id.study}.pgn?comments=true&variations=true&clocks=false`;
  const headers: Record<string, string> = {};
  if (data.settings.lichessToken) headers.Authorization = `Bearer ${data.settings.lichessToken}`;
  const r = await fetch(url, { headers });
  if (r.status === 404) throw new Error("Study not found. Is it public (or unlisted)?");
  if (!r.ok) throw new Error(`Lichess returned ${r.status}.`);
  return r.text();
}

export interface ExplorerMove {
  san: string;
  uci: string;
  white: number;
  draws: number;
  black: number;
}

const BUCKETS = [1000, 1200, 1400, 1600, 1800, 2000, 2200, 2500];
export function bucketFor(rating: number): number {
  let best = BUCKETS[0];
  for (const b of BUCKETS) if (Math.abs(b - rating) < Math.abs(best - rating)) best = b;
  return best;
}

const CACHE_KEY = "linedrill:explorer";
let cache: Record<string, { t: number; moves: ExplorerMove[] }> = {};
try {
  cache = JSON.parse(localStorage.getItem(CACHE_KEY) || "{}");
} catch {
  cache = {};
}

export class ExplorerAuthError extends Error {}

export function hasExplorer(): boolean {
  return !!data.settings.lichessToken;
}

/** Moves real Lichess players make in this position at roughly this rating (blitz/rapid/classical). */
export async function explorerMoves(fen: string, rating: number): Promise<ExplorerMove[]> {
  const token = data.settings.lichessToken;
  if (!token) throw new ExplorerAuthError("No Lichess token set.");
  const b = bucketFor(rating);
  const key = `${b}|${fen}`;
  const hit = cache[key];
  if (hit && Date.now() - hit.t < 30 * 86400e3) return hit.moves;
  const url = `https://explorer.lichess.ovh/lichess?variant=standard&speeds=blitz,rapid,classical&ratings=${b}&moves=12&topGames=0&recentGames=0&fen=${encodeURIComponent(fen)}`;
  const r = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (r.status === 401) throw new ExplorerAuthError("Lichess rejected the token.");
  if (r.status === 429) throw new Error("Lichess rate limit hit; wait a minute.");
  if (!r.ok) throw new Error(`Explorer returned ${r.status}.`);
  const j = await r.json();
  const moves: ExplorerMove[] = (j.moves || []).map((m: ExplorerMove) => ({
    san: m.san,
    uci: m.uci,
    white: m.white,
    draws: m.draws,
    black: m.black,
  }));
  cache[key] = { t: Date.now(), moves };
  const keys = Object.keys(cache);
  if (keys.length > 3000) for (const k of keys.slice(0, 500)) delete cache[k];
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    cache = {};
  }
  return moves;
}

export function total(m: ExplorerMove) {
  return m.white + m.draws + m.black;
}

export function setToken(t: string) {
  data.settings.lichessToken = t.trim() || undefined;
  save();
}
