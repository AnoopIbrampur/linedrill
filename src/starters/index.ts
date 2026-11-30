// Starter repertoires. Lines are standard opening theory; notes are written for this app.
export type { Starter } from "./types";
import type { Starter } from "./types";
import { italian } from "./italian";
import { london } from "./london";
import { caroKann } from "./caroKann";
import { qgd } from "./qgd";
import { ruyLopez } from "./ruyLopez";
import { queensGambit } from "./queensGambit";
import { vienna } from "./vienna";
import { scotch } from "./scotch";
import { english } from "./english";
import { smithMorra } from "./smithMorra";
import { kingsGambit } from "./kingsGambit";
import { evans } from "./evans";
import { najdorf } from "./najdorf";
import { french } from "./french";
import { scandinavian } from "./scandinavian";
import { kingsIndian } from "./kingsIndian";
import { nimzo } from "./nimzo";
import { slav } from "./slav";
import { openGamesBlack } from "./openGamesBlack";
import { pirc } from "./pirc";
import { dutch } from "./dutch";
import { catalan } from "./catalan";
import { grunfeld } from "./grunfeld";
import { reti } from "./reti";
import { trompowsky } from "./trompowsky";
import { kia } from "./kia";
import { alapin } from "./alapin";
import { dragon } from "./dragon";
import { benko } from "./benko";
import { petrov } from "./petrov";

export const STARTERS: Starter[] = [
  italian,
  london,
  caroKann,
  qgd,
  ruyLopez,
  queensGambit,
  vienna,
  scotch,
  english,
  smithMorra,
  kingsGambit,
  evans,
  najdorf,
  french,
  scandinavian,
  kingsIndian,
  nimzo,
  slav,
  openGamesBlack,
  pirc,
  dutch,
  catalan,
  grunfeld,
  reti,
  trompowsky,
  kia,
  alapin,
  dragon,
  benko,
  petrov,
];

/** Seeded into a brand-new user's list; the rest live in the library. */
export const DEFAULT_STARTERS = ["starter-italian", "starter-london", "starter-caro", "starter-qgd"];
