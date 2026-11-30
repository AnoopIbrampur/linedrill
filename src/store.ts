// Persistence (localStorage) + FSRS scheduling per line.
import { createEmptyCard, fsrs, Rating, type Card, type Grade } from "ts-fsrs";
import { listLines, reconcileProgress, type Repertoire } from "./tree";

const KEY = "linedrill:v1";
const scheduler = fsrs({ enable_fuzz: true });

export interface LineState {
  card: Card;
  learnedAt: number;
  reviews: number;
  lapses: number;
}

export interface Data {
  repertoires: Repertoire[];
  // progress[repId][lineId]
  progress: Record<string, Record<string, LineState>>;
  settings: { lichessToken?: string; sound?: boolean; autoplayDelay?: number; premoves?: boolean; boardTheme?: string; pieceSet?: string; botLevel?: string; botColor?: "w" | "b" | "random"; evalBar?: boolean };
  stats: {
    days: Record<string, number>; // yyyy-mm-dd -> lines trained
    timeTrialBest: Record<string, number>;
    puzzleBest: Record<string, number>; // best solve streak per repertoire
    bot: Record<string, { w: number; l: number; d: number }>; // record vs the practice bot, per level
  };
}

function empty(): Data {
  return { repertoires: [], progress: {}, settings: { sound: true, autoplayDelay: 450 }, stats: { days: {}, timeTrialBest: {}, puzzleBest: {}, bot: {} } };
}

function revive(d: Data): Data {
  for (const rep of Object.values(d.progress)) {
    for (const st of Object.values(rep)) {
      st.card.due = new Date(st.card.due);
      if (st.card.last_review) st.card.last_review = new Date(st.card.last_review);
    }
  }
  const e = empty();
  return { ...e, ...d, settings: { ...e.settings, ...d.settings }, stats: { ...e.stats, ...d.stats } };
}

export function load(): Data {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return revive(JSON.parse(raw));
  } catch (e) {
    console.error("load failed", e);
  }
  return empty();
}

export let data: Data = load();

export function save() {
  localStorage.setItem(KEY, JSON.stringify(data));
}

export function exportJson(): string {
  return JSON.stringify({ app: "linedrill", version: 1, exportedAt: new Date().toISOString(), data }, null, 1);
}

export function importJson(text: string) {
  const parsed = JSON.parse(text);
  const d = parsed?.app === "linedrill" ? parsed.data : parsed;
  if (!d || !Array.isArray(d.repertoires)) throw new Error("Not a LineDrill backup file.");
  data = revive(d);
  save();
}

export function progressOf(repId: string): Record<string, LineState> {
  return (data.progress[repId] ??= {});
}

export function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function bumpDay() {
  const t = today();
  data.stats.days[t] = (data.stats.days[t] ?? 0) + 1;
}

/** First successful pass in Learn mode: create the FSRS card. */
export function markLearned(repId: string, lineId: string, mistakes: number) {
  const prog = progressOf(repId);
  if (prog[lineId]) return grade(repId, lineId, mistakes ? Rating.Hard : Rating.Good);
  const now = new Date();
  const res = scheduler.next(createEmptyCard(now), now, mistakes ? Rating.Hard : Rating.Good);
  prog[lineId] = { card: res.card, learnedAt: now.getTime(), reviews: 1, lapses: 0 };
  bumpDay();
  save();
}

export function grade(repId: string, lineId: string, rating: Grade) {
  const prog = progressOf(repId);
  const st = prog[lineId];
  if (!st) return;
  const now = new Date();
  st.card = scheduler.next(st.card, now, rating).card;
  st.reviews++;
  if (rating === Rating.Again) st.lapses++;
  bumpDay();
  save();
}

/** Grade from performance: wrong move -> Again, hint -> Hard, clean -> Good (fast & clean -> Easy). */
export function ratingFor(mistakes: number, hints: number, secondsPerMove: number): Grade {
  if (mistakes > 0) return Rating.Again;
  if (hints > 0) return Rating.Hard;
  if (secondsPerMove < 1.8) return Rating.Easy;
  return Rating.Good;
}

/** A missed puzzle: bring the line back for review now (no lapse recorded). */
export function flagDue(repId: string, lineId: string): boolean {
  const st = progressOf(repId)[lineId];
  if (!st) return false;
  st.card = { ...st.card, due: new Date() };
  save();
  return true;
}

export function nextIntervalText(repId: string, lineId: string): string {
  const st = progressOf(repId)[lineId];
  if (!st) return "";
  return relTime(st.card.due);
}

export function relTime(d: Date): string {
  const ms = d.getTime() - Date.now();
  if (ms <= 0) return "now";
  const m = ms / 60000;
  if (m < 60) return `in ${Math.max(1, Math.round(m))} min`;
  const h = m / 60;
  if (h < 24) return `in ${Math.round(h)} h`;
  const days = h / 24;
  if (days < 45) return `in ${Math.round(days)} d`;
  return `in ${Math.round(days / 30)} mo`;
}

export function streak(): number {
  let n = 0;
  const d = new Date();
  // today counts if trained; otherwise start from yesterday
  const key = (x: Date) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
  if (!data.stats.days[key(d)]) d.setDate(d.getDate() - 1);
  while (data.stats.days[key(d)]) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

/** Keep review history when a learned line is extended or trimmed in the editor. */
export function reconcile(rep: Repertoire) {
  const prog = progressOf(rep.id);
  const ids = listLines(rep).map((l) => l.id);
  // carried-over lines are due now so the new tail gets reviewed soon
  if (reconcileProgress(prog, ids, (st) => ({ ...st, card: { ...st.card, due: new Date() } }))) save();
}

export { Rating };
