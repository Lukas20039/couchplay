// Controller-Views der eingebauten Spiele, per dynamischem import() nachgeladen (eigene Chunks).
// Neues Spiel: eine Zeile ergänzen.
import type { ControllerViewFactory, ViewModuleLoader } from "@couchplay/game-sdk/client";

export const CONTROLLER_VIEWS: Record<string, ViewModuleLoader<ControllerViewFactory>> = {
  quiz: () => import("@couchplay/game-quiz/controller"),
  tictactoe: () => import("@couchplay/game-tictactoe/controller"),
  wortgarten: () => import("@couchplay/game-wortgarten/controller"),
  schiffe: () => import("@couchplay/game-schiffe/controller"),
  blockblast: () => import("@couchplay/game-blockblast/controller"),
  kennstdu: () => import("@couchplay/game-kennstdu/controller"),
  schaetzen: () => import("@couchplay/game-schaetzen/controller"),
  zeichnen: () => import("@couchplay/game-zeichnen/controller"),
  sortiert: () => import("@couchplay/game-sortiert/controller"),
  flunkern: () => import("@couchplay/game-flunkern/controller"),
  wuerdeeher: () => import("@couchplay/game-wuerdeeher/controller"),
  stadtland: () => import("@couchplay/game-stadtland/controller"),
  spion: () => import("@couchplay/game-spion/controller"),
  viergewinnt: () => import("@couchplay/game-viergewinnt/controller"),
  allesodernichts: () => import("@couchplay/game-allesodernichts/controller"),
  kritzelpost: () => import("@couchplay/game-kritzelpost/controller"),
  drueberdrunter: () => import("@couchplay/game-drueberdrunter/controller"),
  zweifelmuenze: () => import("@couchplay/game-zweifelmuenze/controller"),
  ausdruckssache: () => import("@couchplay/game-ausdruckssache/controller"),
  reingefallen: () => import("@couchplay/game-reingefallen/controller"),
  letztesprozent: () => import("@couchplay/game-letztesprozent/controller"),
  blackjack: () => import("@couchplay/game-blackjack/controller"),
  einerbleibt: () => import("@couchplay/game-einerbleibt/controller"),
};
