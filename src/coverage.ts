// Coverage score: how much of real-world play your repertoire answers.
//
// Walk the move tree. At each position where it's the opponent's move, ask what real players play
// there (with game counts). Moves your tree answers continue the walk; moves it doesn't are gaps.
// Score = the share of games where the opponent stays inside your prep until your line ends.
import { sideOfPly, START_FEN, type MoveNode, type Repertoire } from "./tree";

export interface PlayedMove {
  san: string;
  games: number;
}

export type MovesAt = (fen: string) => Promise<PlayedMove[]>;

export interface CoverageGap {
  path: string[]; // SAN path to the position before the gap move
  san: string; // the opponent move you have no answer to
  reach: number; // share of all games that reach this gap
  games: number; // games with this move in that position
}

export interface CoverageResult {
  score: number; // 0..1
  gaps: CoverageGap[]; // sorted, most common first
  positions: number; // opponent-to-move positions checked
}

export interface CoverageOptions {
  minGames?: number; // below this many games a position is too rare to judge; counts as covered
  onProgress?: (done: number, total: number) => void;
}

/** Number of opponent-to-move positions the walk will query (for progress bars). */
export function countQueries(rep: Repertoire): number {
  let n = 0;
  const walk = (nodes: MoveNode[], ply: number) => {
    if (!nodes.length) return;
    if (sideOfPly(ply) === rep.side) return walk(nodes[0].children, ply + 1);
    n++;
    for (const c of nodes) walk(c.children, ply + 1);
  };
  walk(rep.root, 0);
  return n;
}

export async function computeCoverage(rep: Repertoire, movesAt: MovesAt, opts: CoverageOptions = {}): Promise<CoverageResult> {
  const minGames = opts.minGames ?? 30;
  const total = countQueries(rep);
  const gaps: CoverageGap[] = [];
  let done = 0;

  const walk = async (nodes: MoveNode[], ply: number, fen: string, path: string[], reach: number): Promise<number> => {
    if (!nodes.length) return 1; // end of your prepared line: you got here in book
    if (sideOfPly(ply) === rep.side) {
      // Your move: follow your (first) repertoire choice.
      const mine = nodes[0];
      return walk(mine.children, ply + 1, mine.fen, [...path, mine.san], reach);
    }
    const played = (await movesAt(fen)).filter((m) => m.games > 0);
    done++;
    opts.onProgress?.(done, total);
    const sum = played.reduce((s, m) => s + m.games, 0);
    if (sum < minGames) return 1;
    let covered = 0;
    for (const m of played) {
      const p = m.games / sum;
      const child = nodes.find((n) => n.san === m.san);
      if (child) covered += p * (await walk(child.children, ply + 1, child.fen, [...path, child.san], reach * p));
      else gaps.push({ path, san: m.san, reach: reach * p, games: m.games });
    }
    return covered;
  };

  const score = await walk(rep.root, 0, START_FEN, [], 1);
  gaps.sort((a, b) => b.reach - a.reach);
  return { score, gaps, positions: done };
}
