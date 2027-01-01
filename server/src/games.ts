// Eingebaute Spiele. Neue Spiele hier registrieren (eine Zeile pro Spiel).
import type { AnyGameDefinition } from "@couchplay/game-sdk";
import blockblast from "@couchplay/game-blockblast/server";
import flunkern from "@couchplay/game-flunkern/server";
import kennstdu from "@couchplay/game-kennstdu/server";
import quiz from "@couchplay/game-quiz/server";
import allesodernichts from "@couchplay/game-allesodernichts/server";
import schaetzen from "@couchplay/game-schaetzen/server";
import sortiert from "@couchplay/game-sortiert/server";
import schiffe from "@couchplay/game-schiffe/server";
import tictactoe from "@couchplay/game-tictactoe/server";
import wuerdeeher from "@couchplay/game-wuerdeeher/server";
import zeichnen from "@couchplay/game-zeichnen/server";
import wortgarten from "@couchplay/game-wortgarten/server";
import stadtland from "@couchplay/game-stadtland/server";
import spion from "@couchplay/game-spion/server";
import viergewinnt from "@couchplay/game-viergewinnt/server";
import kritzelpost from "@couchplay/game-kritzelpost/server";
import drueberdrunter from "@couchplay/game-drueberdrunter/server";
import zweifelmuenze from "@couchplay/game-zweifelmuenze/server";
import ausdruckssache from "@couchplay/game-ausdruckssache/server";
import reingefallen from "@couchplay/game-reingefallen/server";
import letztesprozent from "@couchplay/game-letztesprozent/server";
import blackjack from "@couchplay/game-blackjack/server";
import einerbleibt from "@couchplay/game-einerbleibt/server";

export const BUILTIN_GAMES: readonly AnyGameDefinition[] = [quiz, allesodernichts, reingefallen, letztesprozent, blackjack, schaetzen, drueberdrunter, sortiert, flunkern, zweifelmuenze, zeichnen, kritzelpost, ausdruckssache, kennstdu, wuerdeeher, stadtland, einerbleibt, spion, tictactoe, wortgarten, schiffe, viergewinnt, blockblast];
