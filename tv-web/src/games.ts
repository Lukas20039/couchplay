// TV-Views der eingebauten Spiele, per dynamischem import() nachgeladen (eigene Chunks).
// Neues Spiel: eine Zeile ergänzen.
import type { TvViewFactory, ViewModuleLoader } from "@couchplay/game-sdk/client";

export const TV_VIEWS: Record<string, ViewModuleLoader<TvViewFactory>> = {
  quiz: () => import("@couchplay/game-quiz/tv"),
  tictactoe: () => import("@couchplay/game-tictactoe/tv"),
  wortgarten: () => import("@couchplay/game-wortgarten/tv"),
  schiffe: () => import("@couchplay/game-schiffe/tv"),
  blockblast: () => import("@couchplay/game-blockblast/tv"),
  kennstdu: () => import("@couchplay/game-kennstdu/tv"),
  schaetzen: () => import("@couchplay/game-schaetzen/tv"),
  zeichnen: () => import("@couchplay/game-zeichnen/tv"),
  sortiert: () => import("@couchplay/game-sortiert/tv"),
  flunkern: () => import("@couchplay/game-flunkern/tv"),
  wuerdeeher: () => import("@couchplay/game-wuerdeeher/tv"),
  stadtland: () => import("@couchplay/game-stadtland/tv"),
  spion: () => import("@couchplay/game-spion/tv"),
  viergewinnt: () => import("@couchplay/game-viergewinnt/tv"),
  allesodernichts: () => import("@couchplay/game-allesodernichts/tv"),
  kritzelpost: () => import("@couchplay/game-kritzelpost/tv"),
  drueberdrunter: () => import("@couchplay/game-drueberdrunter/tv"),
  zweifelmuenze: () => import("@couchplay/game-zweifelmuenze/tv"),
  ausdruckssache: () => import("@couchplay/game-ausdruckssache/tv"),
  reingefallen: () => import("@couchplay/game-reingefallen/tv"),
  letztesprozent: () => import("@couchplay/game-letztesprozent/tv"),
  blackjack: () => import("@couchplay/game-blackjack/tv"),
  einerbleibt: () => import("@couchplay/game-einerbleibt/tv"),
};
