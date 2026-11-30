// Board colour themes and piece sets. Applied through CSS variables so every board updates at once.
import { data } from "./store";

export interface BoardTheme {
  id: string;
  name: string;
  light: string;
  dark: string;
}

export const BOARD_THEMES: BoardTheme[] = [
  { id: "sage", name: "Sage", light: "#ece6d6", dark: "#7f9e8f" },
  { id: "green", name: "Green", light: "#eeeed2", dark: "#769656" },
  { id: "brown", name: "Brown", light: "#f0d9b5", dark: "#b58863" },
  { id: "walnut", name: "Walnut", light: "#e8cfa6", dark: "#8f5f3a" },
  { id: "blue", name: "Blue", light: "#dee3e6", dark: "#8ca2ad" },
  { id: "ocean", name: "Ocean", light: "#e2ebf3", dark: "#4f7aa3" },
  { id: "purple", name: "Purple", light: "#efe9f7", dark: "#8b74b0" },
  { id: "coral", name: "Coral", light: "#f3e4d6", dark: "#cf8467" },
  { id: "slate", name: "Slate", light: "#e4e6e8", dark: "#8a9097" },
  { id: "night", name: "Night", light: "#9aa4b1", dark: "#4a5361" },
];

export const PIECE_SETS = [
  { id: "staunty", name: "Staunty" },
  { id: "standard", name: "Classic" },
];

export function currentTheme(): BoardTheme {
  return BOARD_THEMES.find((t) => t.id === data.settings.boardTheme) ?? BOARD_THEMES[0];
}

export function currentPieceSet(): string {
  return PIECE_SETS.some((p) => p.id === data.settings.pieceSet) ? data.settings.pieceSet! : "staunty";
}

/** Push the chosen board colours into CSS variables. */
export function applyBoardTheme(t: BoardTheme = currentTheme()) {
  const s = document.documentElement.style;
  s.setProperty("--sq-light", t.light);
  s.setProperty("--sq-dark", t.dark);
}
