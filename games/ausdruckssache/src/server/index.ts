// Serverlogik „Ausdruckssache“ (server-authoritative), 3–8 Spieler.
// Ablauf: intro → (choose → ready → play → summary)* → final → ctx.end().
// Reihum steht eine Person auf der Bühne: erklären (mit verbotenen Wörtern), zeichnen oder stumm vorspielen.
// Vorher wählt sie die Schwierigkeit 1–3; jeder erratene Begriff bringt so viele Punkte.
// Teams treten paarweise auf: Beide Teams haben gleich viele Auftritte und je Paar dieselbe Art.
// Finale (letztes Paar bzw. letzte Runde): Wer führt, beginnt; Rückstand bringt Extra-Zeit; Punkte zählen doppelt.
// So kann die Seite, die als Letzte auftritt, immer noch gewinnen.
import { defineGame, type GameContext, type TimerId } from "@couchplay/game-sdk";
import type { PlayerId, SettingsValues } from "@couchplay/protocol";
import manifest from "../../manifest.json" with { type: "json" };
import { DRAW_LIMITS, KINDS } from "../constants.js";
import { ALL_TERMS, type TermDef } from "../data/index.js";
import { unpackSeen } from "../seen.js";
import {
  FINALE,
  SKIPS_PER_TURN,
  strokeCost,
  TIMING,
  type AsInput,
  type AsPlayerInfo,
  type AsPlayerView,
  type AsResultData,
  type AsSettings,
  type AsTvState,
  type Change,
  type EndReason,
  type EntryStatus,
  type Kind,
  type Level,
  type Mode,
  type Person,
  type SideInfo,
  type SolvedTerm,
  type Stroke,
  type SummaryEntry,
  type Team,
} from "../shared.js";
import { AsInputSchema } from "./input.js";

type Ctx = GameContext<AsSettings, AsTvState, AsPlayerView>;
type Phase = "intro" | "choose" | "ready" | "play" | "summary" | "final" | "done";
type DrawInput = Extract<AsInput, { type: "stroke" | "fill" | "undo" | "clear" }>;

export function parseAsSettings(values: SettingsValues): AsSettings {
  const raw: readonly unknown[] = Array.isArray(values.kinds) ? values.kinds : [];
  const kinds = KINDS.filter((k) => raw.includes(k));
  const num = (v: unknown, fallback: number, min: number, max: number): number =>
    typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : fallback;
  return {
    mode: values.mode === "solo" ? "solo" : "teams",
    kinds: kinds.length > 0 ? kinds : [...KINDS],
    turnSeconds: num(values.turnSeconds, 60, 30, 180),
    rounds: num(values.rounds, 2, 1, 3),
  };
}

/** Extra-Zeit im Finale (Sekunden) bei `deficit` Punkten Rückstand auf die Führenden. */
export const bonusSeconds = (deficit: number): number => Math.min(FINALE.maxBonusSeconds, Math.max(0, deficit) * FINALE.secondsPerPoint);

interface Side {
  id: string;
  team: Team | null;
  score: number;
  gained: number;
}

interface Entry {
  n: number;
  term: TermDef;
  status: EntryStatus;
  points: number;
  by: PlayerId | null;
  at: number;
}

export default defineGame<AsSettings, AsInput, AsTvState, AsPlayerView>({
  manifest,
  inputSchema: AsInputSchema,
  parseSettings: parseAsSettings,
  createGame(ctx: Ctx) {
    const { settings } = ctx;
    const turnMs = settings.turnSeconds * 1000;

    // ------------------------------------------------------------ Teams und Reihenfolge

    /** Zufällige Reihenfolge: bestimmt Teams und wer wann auftritt. */
    const order = ctx.rng.shuffle(ctx.players.map((p) => p.id));
    const orderOf = new Map(order.map((id, i) => [id, i]));
    const left = new Set<PlayerId>();
    const performed = new Map<PlayerId, number>(order.map((id) => [id, 0]));
    const solvedBy = new Map<PlayerId, number>(order.map((id) => [id, 0]));

    let mode: Mode = settings.mode === "teams" && order.length >= 4 ? "teams" : "solo";
    const teamOf = new Map<PlayerId, Team>();
    if (mode === "teams") {
      // Bei ungerader Zahl entscheidet der Zufall, welches Team größer ist.
      const offset = ctx.rng.int(0, 1);
      order.forEach((id, i) => teamOf.set(id, ((i + offset) % 2) as Team));
    }
    const starter = ctx.rng.int(0, 1) as Team;
    let sides: Side[] =
      mode === "teams"
        ? ([0, 1] as const).map((team) => ({ id: `team${team}`, team, score: 0, gained: 0 }))
        : ctx.players.map((p) => ({ id: p.id, team: null, score: 0, gained: 0 }));

    // Teams: `pair` = laufendes Auftrittspaar, `pairDone` = Teams, die darin schon dran waren.
    // Das kleinere Team tritt gleich oft auf – einzelne Mitglieder sind dann öfter dran.
    const pairs = settings.rounds * Math.ceil(order.length / 2);
    let pair = 0;
    let pairDone: Team[] = [];
    let pairKind: Kind | null = null;
    // Jeder gegen jeden: `lapDone` = in dieser Runde schon aufgetreten.
    let laps = settings.rounds;
    let lap = 0;
    const lapDone = new Set<PlayerId>();
    let converted = false;

    const isActive = (id: PlayerId): boolean => !left.has(id);
    const activeIds = (): PlayerId[] => order.filter(isActive);
    const members = (team: Team): PlayerId[] => order.filter((id) => isActive(id) && teamOf.get(id) === team);
    const sideOf = (id: PlayerId): Side => sides.find((s) => (mode === "teams" ? s.team === teamOf.get(id) : s.id === id))!;
    const person = (id: PlayerId): Person => {
      const p = ctx.players.find((x) => x.id === id)!;
      return { id: p.id, name: p.name, avatar: p.avatar, color: p.color };
    };
    const byOrder = (a: PlayerId, b: PlayerId): number => orderOf.get(a)! - orderOf.get(b)!;
    /** Wer verbunden ist, kommt zuerst dran. */
    const byConnected = (a: PlayerId, b: PlayerId): number => Number(ctx.isConnected(b)) - Number(ctx.isConnected(a));

    // ------------------------------------------------------------ Begriffe

    const previousIds = new Set(((ctx.previous?.data as Partial<AsResultData> | undefined)?.wordIds ?? []).filter((x) => typeof x === "string"));
    const seenBy = new Map<PlayerId, Set<string>>();
    const deck = ctx.rng.shuffle(ALL_TERMS);
    const usedIds: string[] = [];
    const usedSet = new Set<string>();

    /** Nächster Begriff: noch nicht gespielt, möglichst von niemandem gekannt. */
    const drawTerm = (kind: Kind, level: Level): TermDef => {
      const penalty = (t: TermDef): number => {
        let n = usedSet.has(t.id) ? 100 : 0;
        if (t.id === usedIds.at(-1)) n += 100;
        if (previousIds.has(t.id)) n += 1;
        for (const [id, seen] of seenBy) if (isActive(id) && seen.has(t.id)) n += 2;
        return n;
      };
      let best: TermDef | null = null;
      let bestScore = Infinity;
      for (const t of deck) {
        if (t.level !== level || !t.kinds.includes(kind)) continue;
        const s = penalty(t);
        if (s < bestScore) {
          best = t;
          bestScore = s;
          if (s === 0) break;
        }
      }
      usedSet.add(best!.id);
      usedIds.push(best!.id);
      return best!;
    };

    // ------------------------------------------------------------ Arten gleichmäßig verteilen

    const kindTotal = new Map<Kind, number>(settings.kinds.map((k) => [k, 0]));
    const kindOf = new Map<PlayerId, Map<Kind, number>>();
    /** Art, die insgesamt am seltensten dran war; bei Gleichstand jene, die diese Darsteller am seltensten hatten (sonst Zufall). */
    const pickKind = (performers: readonly PlayerId[]): Kind => {
      const cost = (k: Kind): number => kindTotal.get(k)! * 10 + performers.reduce((n, id) => n + (kindOf.get(id)?.get(k) ?? 0), 0);
      const kinds = ctx.rng.shuffle(settings.kinds);
      return kinds.reduce((a, b) => (cost(b) < cost(a) ? b : a));
    };
    const countKind = (id: PlayerId, k: Kind): void => {
      kindTotal.set(k, kindTotal.get(k)! + 1);
      const own = kindOf.get(id) ?? new Map<Kind, number>();
      own.set(k, (own.get(k) ?? 0) + 1);
      kindOf.set(id, own);
    };

    // ------------------------------------------------------------ Zustand des Auftritts

    let phase: Phase = "intro";
    let turn = -1;
    let endsAt = 0;
    let durationMs = 0;
    let timer: TimerId | null = null;
    let performerId: PlayerId = order[0]!;
    let kind: Kind = settings.kinds[0]!;
    let level: Level = 1;
    let finale = false;
    let factor = 1;
    let bonus = 0;
    let change: Change | null = null;
    let reason: EndReason = "time";
    let watchdogId: PlayerId | null = null;
    const watched = new Map<PlayerId, number>();
    let entries: Entry[] = [];
    let current: Entry | null = null;
    let termNo = 0;
    let skipsLeft = 0;
    let strokes: Stroke[] = [];
    let usedStrokeIds = new Set<number>();
    let nextStrokeId = 0;
    let pointCount = 0;
    let rev = 0;

    const remainingTurns = (): number =>
      mode === "teams"
        ? (pairs - pair) * 2 - pairDone.length
        : activeIds().filter((id) => !lapDone.has(id)).length + (laps - lap - 1) * activeIds().length;

    // ------------------------------------------------------------ Ansichten

    const ranks = (): Map<string, number> => {
      const sorted = [...sides].sort((a, b) => b.score - a.score);
      const out = new Map<string, number>();
      sorted.forEach((s, i) => {
        const prev = sorted[i - 1];
        out.set(s.id, prev && prev.score === s.score ? out.get(prev.id)! : i + 1);
      });
      return out;
    };
    const sideInfos = (): SideInfo[] => {
      const rank = ranks();
      const infos = sides.map((s) => ({
        id: s.id,
        team: s.team,
        members: s.team === null ? [s.id] : order.filter((id) => teamOf.get(id) === s.team),
        score: s.score,
        rank: rank.get(s.id)!,
        gained: s.gained,
      }));
      return mode === "teams" ? infos : infos.sort((a, b) => a.rank - b.rank || byOrder(a.id, b.id));
    };
    const playerInfos = (): AsPlayerInfo[] =>
      ctx.players.map((p) => ({ ...person(p.id), team: mode === "teams" ? teamOf.get(p.id)! : null, left: left.has(p.id) }));

    /** Richtwert für den Vorhang: etwa so viele Punkte schafft eine Seite im ganzen Spiel. */
    const goal = (): number => (mode === "teams" ? pairs * 12 : settings.rounds * (10 + ctx.players.length * 2));

    const solvedTerm = (e: Entry): SolvedTerm => ({ n: e.n, word: e.term.word, points: e.points, by: e.by ? person(e.by) : null });
    const summaryEntries = (): SummaryEntry[] => entries.map((e) => ({ ...solvedTerm(e), status: e.status }));
    const solvedCount = (): number => entries.filter((e) => e.status === "ok").length;
    const violations = (): number => entries.filter((e) => e.status === "violation").length;
    const gained = (): number => sideOf(performerId).gained;
    const copyStrokes = (): Stroke[] => strokes.map((s) => ({ ...s, points: s.points.slice() }));
    const totalTurns = (): number => Math.max(1, turn + 1 + remainingTurns());

    const tvState = (): AsTvState => {
      const base = { mode, turn: Math.max(0, turn), total: totalTurns(), players: playerInfos(), sides: sideInfos(), goal: goal() };
      if (phase === "intro") return { ...base, phase, endsAt };
      if (phase === "final" || phase === "done") return { ...base, phase: "final", endsAt };
      const t = { ...base, performer: person(performerId), sideId: sideOf(performerId).id, kind, finale, factor, bonusSeconds: bonus, endsAt };
      const watchdog = watchdogId ? person(watchdogId) : null;
      switch (phase) {
        case "choose":
          return { ...t, phase, change };
        case "ready":
          return { ...t, phase, level, watchdog };
        case "play":
          return {
            ...t,
            phase,
            durationMs,
            level,
            watchdog,
            solved: entries
              .filter((e) => e.status === "ok")
              .map(solvedTerm)
              .reverse(),
            skipsLeft,
            violations: violations(),
            strokes: copyStrokes(),
            rev,
          };
        case "summary":
          return { ...t, phase, entries: summaryEntries(), gained: gained(), reason };
      }
    };

    /** Letzter gewerteter Begriff, solange ihn der Aufpasser noch beanstanden darf. */
    const disputable = (): Entry | null => {
      const last = entries.at(-1);
      return kind === "explain" && last?.status === "ok" && ctx.now() < last.at + TIMING.reportWindowMs ? last : null;
    };

    const viewFor = (id: PlayerId): AsPlayerView => {
      const side = sideOf(id);
      const base = {
        mode,
        turn: Math.max(0, turn),
        total: totalTurns(),
        team: mode === "teams" ? teamOf.get(id)! : null,
        score: side.score,
        rank: ranks().get(side.id)!,
        sideCount: sides.length,
      };
      if (phase === "intro") return { ...base, phase, endsAt, mates: mode === "teams" ? members(teamOf.get(id)!).filter((x) => x !== id).map(person) : [] };
      if (phase === "final" || phase === "done") return { ...base, phase: "final" };
      const t = { ...base, performer: person(performerId), kind, finale, factor };
      const audience = mode === "teams" && teamOf.get(id) !== teamOf.get(performerId) ? "watch" : "guess";
      const performing = id === performerId;
      switch (phase) {
        case "choose":
          return performing ? { ...t, phase, role: "perform", endsAt, durationMs: TIMING.chooseMs } : { ...t, phase, role: audience };
        case "ready":
          return { ...t, phase, role: performing ? "perform" : id === watchdogId ? "watchdog" : audience, endsAt, level };
        case "play": {
          const term = { n: current!.n, id: current!.term.id, word: current!.term.word, forbidden: kind === "explain" ? [...current!.term.forbidden] : [] };
          if (performing)
            return {
              ...t,
              phase,
              role: "perform",
              level,
              term,
              endsAt,
              durationMs,
              skipsLeft,
              solved: solvedCount(),
              gained: gained(),
              violations: violations(),
              guessers: mode === "solo" ? activeIds().filter((x) => x !== performerId).map(person) : null,
              strokes: copyStrokes(),
              nextStrokeId,
            };
          if (id === watchdogId) {
            const last = disputable();
            return {
              ...t,
              phase,
              role: "watchdog",
              term,
              last: last ? { n: last.n, word: last.term.word, until: last.at + TIMING.reportWindowMs } : null,
              endsAt,
              durationMs,
              violations: violations(),
            };
          }
          return { ...t, phase, role: audience, endsAt, durationMs, solved: solvedCount(), gained: gained() };
        }
        case "summary":
          return {
            ...t,
            phase,
            role: performing ? "perform" : audience,
            entries: summaryEntries(),
            gained: gained(),
            ownGained: side.gained,
            wordIds: entries.map((e) => e.term.id),
          };
      }
    };

    /** Gedrosselte Ausgabe: `soon()` höchstens alle `intervalMs` (der letzte Stand kommt garantiert an), `now()` sofort. */
    const throttled = (intervalMs: number, send: () => void) => {
      let last = -Infinity;
      let pending: TimerId | null = null;
      const now = (): void => {
        if (pending !== null) ctx.timers.clear(pending);
        pending = null;
        last = ctx.now();
        send();
      };
      return {
        now,
        soon(): void {
          if (pending !== null) return;
          const wait = last + intervalMs - ctx.now();
          if (wait <= 0) now();
          else pending = ctx.timers.setTimeout(now, wait);
        },
      };
    };
    const tvOut = throttled(TIMING.tvThrottleMs, () => ctx.broadcastTv(tvState()));
    // Sicherung für Reconnects: die gecachte Ansicht des Zeichners enthält regelmäßig seine Striche.
    const drawerBackup = throttled(TIMING.drawerBackupMs, () => {
      if (phase === "play" && kind === "draw" && isActive(performerId)) ctx.sendToPlayer(performerId, viewFor(performerId));
    });
    const publish = (): void => {
      tvOut.now();
      ctx.sendToAllPlayers((p) => viewFor(p.id));
    };

    /** Phasen-Countdown. `skippable` nur für reine Wartezeiten (nie Auswahl/Spielzeit). */
    const schedule = (ms: number, next: () => void, skippable: boolean): void => {
      if (timer !== null) ctx.timers.clear(timer);
      const cd = ctx.timers.countdown(
        ms,
        () => {
          timer = null;
          next();
        },
        { skippable },
      );
      timer = cd.id;
      endsAt = cd.endsAt;
    };

    // ------------------------------------------------------------ Reihenfolge der Auftritte

    /** Umbau auf „jeder gegen jeden“: Alle behalten den Stand ihres Teams, es folgt noch eine Finalrunde. */
    const toSolo = (): void => {
      const scores = new Map(ctx.players.map((p) => [p.id, sideOf(p.id).score]));
      mode = "solo";
      converted = true;
      sides = ctx.players.map((p) => ({ id: p.id, team: null, score: scores.get(p.id)!, gained: 0 }));
      laps = 1;
      lap = 0;
      lapDone.clear();
      change = { type: "solo" };
    };

    /** Ein Team braucht mindestens zwei Leute: sonst wechselt jemand herüber oder es wird einzeln weitergespielt. */
    const fixTeams = (): void => {
      while (mode === "teams") {
        const small: Team = members(0).length <= members(1).length ? 0 : 1;
        const big: Team = small === 0 ? 1 : 0;
        if (members(small).length >= 2) return;
        if (members(big).length < 3) return toSolo();
        // Es wechselt, wer schon am öftesten dran war (sonst die Reihenfolge).
        const mover = members(big).sort((a, b) => performed.get(b)! - performed.get(a)! || byOrder(b, a))[0]!;
        teamOf.set(mover, small);
        change = { type: "moved", name: person(mover).name, team: small };
      }
    };

    const nextOfTeam = (team: Team): PlayerId =>
      members(team).sort((a, b) => byConnected(a, b) || performed.get(a)! - performed.get(b)! || byOrder(a, b))[0]!;

    /** Legt Darsteller, Art und Finale des nächsten Auftritts fest; false = alle Auftritte sind vorbei. */
    const pickNext = (): boolean => {
      if (mode === "teams") {
        const first = pairDone[0];
        finale = pair === pairs - 1;
        const [a, b] = [sides[0]!.score, sides[1]!.score];
        const team: Team = first !== undefined ? (first === 0 ? 1 : 0) : finale && a !== b ? (a > b ? 0 : 1) : starter;
        performerId = nextOfTeam(team);
        pairKind ??= pickKind([performerId, nextOfTeam(team === 0 ? 1 : 0)]);
        kind = pairKind;
        pairDone.push(team);
      } else {
        let open = activeIds().filter((id) => !lapDone.has(id));
        if (open.length === 0) {
          lap++;
          lapDone.clear();
          open = activeIds();
        }
        if (lap >= laps) return false;
        finale = lap === laps - 1;
        const score = (id: PlayerId): number => (finale ? sideOf(id).score : 0);
        performerId = open.sort((a, b) => byConnected(a, b) || score(b) - score(a) || byOrder(a, b))[0]!;
        kind = pickKind([performerId]);
        lapDone.add(performerId);
      }
      return true;
    };

    // ------------------------------------------------------------ Phasen

    const startTurn = (): void => {
      if (mode === "teams" && pairDone.length === 2) {
        pair++;
        pairDone = [];
        pairKind = null;
      }
      if (activeIds().length < 3 || (mode === "teams" && pair >= pairs)) return showFinal();
      fixTeams();
      if (!pickNext()) return showFinal();
      turn++;
      performed.set(performerId, performed.get(performerId)! + 1);
      // Doppelt zählt nur, was sich von früheren Auftritten abhebt (bei einer einzigen Runde wäre es sinnlos).
      factor = finale && (mode === "teams" ? pairs > 1 : laps > 1 || converted) ? FINALE.factor : 1;
      bonus = finale ? bonusSeconds(Math.max(...sides.map((s) => s.score)) - sideOf(performerId).score) : 0;
      for (const s of sides) s.gained = 0;
      watchdogId = null;
      entries = [];
      current = null;
      level = 1;
      phase = "choose";
      schedule(TIMING.chooseMs, onChooseTimeout, false);
      publish();
      change = null;
    };

    /** Auftritt fällt aus, bevor er begonnen hat (Darsteller weg). `retry`: das Team stellt jemand anderen. */
    const abandonTurn = (retry: boolean): void => {
      turn--;
      if (retry && mode === "teams") pairDone.pop();
      startTurn();
    };

    const onChooseTimeout = (): void => {
      if (ctx.isConnected(performerId)) return setReady(1);
      abandonTurn(mode === "teams" && members(teamOf.get(performerId)!).some((id) => ctx.isConnected(id)));
    };

    /** Aufpasser: jemand Verbundener aus dem gegnerischen Team, der das bisher am seltensten war. */
    const pickWatchdog = (): void => {
      watchdogId = null;
      if (mode !== "teams" || kind !== "explain") return;
      const rivals = members(teamOf.get(performerId) === 0 ? 1 : 0).filter((id) => ctx.isConnected(id));
      watchdogId = rivals.sort((a, b) => (watched.get(a) ?? 0) - (watched.get(b) ?? 0) || byOrder(a, b))[0] ?? null;
      if (watchdogId) watched.set(watchdogId, (watched.get(watchdogId) ?? 0) + 1);
    };

    const setReady = (l: Level): void => {
      if (phase !== "choose") return;
      level = l;
      countKind(performerId, kind);
      pickWatchdog();
      phase = "ready";
      schedule(TIMING.readyMs, startPlay, false);
      publish();
    };

    const startPlay = (): void => {
      phase = "play";
      skipsLeft = SKIPS_PER_TURN;
      durationMs = turnMs + bonus * 1000;
      schedule(durationMs, () => endPlay("time"), false);
      nextTerm();
    };

    const nextTerm = (): void => {
      current = { n: ++termNo, term: drawTerm(kind, level), status: "open", points: 0, by: null, at: 0 };
      strokes = [];
      usedStrokeIds = new Set();
      nextStrokeId = 0;
      pointCount = 0;
      rev++;
      publish();
    };

    /** Laufenden Begriff abschließen und den nächsten zeigen. */
    const closeTerm = (status: EntryStatus): void => {
      entries.push({ ...current!, status, at: ctx.now() });
      nextTerm();
    };

    const endPlay = (why: EndReason): void => {
      if (phase !== "play") return;
      reason = why;
      if (current) entries.push(current);
      current = null;
      strokes = [];
      phase = "summary";
      schedule(TIMING.summaryMs, startTurn, true);
      publish();
    };

    const showFinal = (): void => {
      phase = "final";
      schedule(TIMING.finalMs, finish, true);
      publish();
    };

    const finish = (): void => {
      if (phase === "done") return;
      phase = "done";
      const rank = ranks();
      const result = ctx.players
        .map((p) => ({ id: p.id, side: sideOf(p.id) }))
        .map(({ id, side }) => ({
          id,
          name: person(id).name,
          team: side.team,
          score: side.score,
          rank: rank.get(side.id)!,
          solved: solvedBy.get(id)!,
          left: left.has(id),
        }))
        .sort((a, b) => a.rank - b.rank || byOrder(a.id, b.id));
      const data: AsResultData = { wordIds: usedIds, mode, sides: sideInfos(), players: result };
      ctx.end({ ranking: result.map((p) => ({ playerId: p.id, score: p.score, rank: p.rank })), data });
    };

    // ------------------------------------------------------------ Eingaben

    const award = (id: PlayerId, points: number): void => {
      const s = sideOf(id);
      s.score += points;
      s.gained += points;
    };

    const onCorrect = (by: PlayerId | undefined): void => {
      const points = level * factor;
      if (mode === "solo") {
        if (!by || by === performerId || !ctx.players.some((p) => p.id === by) || !isActive(by)) return;
        award(by, points);
        current!.by = by;
      }
      award(performerId, points);
      solvedBy.set(performerId, solvedBy.get(performerId)! + 1);
      current!.points = points;
      closeTerm("ok");
    };

    const onReport = (n: number): void => {
      if (n === current!.n) return closeTerm("violation");
      const last = disputable();
      if (!last || last.n !== n) return;
      // Doch noch beanstandet: Punkte wieder weg (Aufpasser gibt es nur im Teammodus).
      award(performerId, -last.points);
      solvedBy.set(performerId, solvedBy.get(performerId)! - 1);
      last.status = "violation";
      last.points = 0;
      publish();
    };

    /** Neue Strich-/Füll-ID annehmen (Folge-Chunks eines rückgängig gemachten Strichs zählen nicht). */
    const claimId = (id: number): boolean => {
      if (usedStrokeIds.has(id)) return false;
      usedStrokeIds.add(id);
      nextStrokeId = Math.max(nextStrokeId, id + 1);
      return true;
    };

    const onDraw = (input: DrawInput): void => {
      if (input.type === "undo") {
        const removed = strokes.pop();
        if (!removed) return;
        pointCount -= strokeCost(removed);
        rev++;
      } else if (input.type === "clear") {
        if (strokes.length === 0) return;
        strokes = [];
        pointCount = 0;
        rev++;
      } else if (input.type === "fill") {
        if (DRAW_LIMITS.drawingPoints - pointCount < DRAW_LIMITS.fillCost) return;
        if (strokes.filter((x) => x.fill).length >= DRAW_LIMITS.fills || !claimId(input.id)) return;
        strokes.push({ id: input.id, color: input.color, size: 0, points: [input.x, input.y], fill: true });
        pointCount += DRAW_LIMITS.fillCost;
      } else {
        const room = DRAW_LIMITS.drawingPoints - pointCount;
        if (room <= 0) return;
        const pts = input.points.length / 2 > room ? input.points.slice(0, room * 2) : input.points;
        const last = strokes.at(-1);
        if (last && !last.fill && last.id === input.id) last.points.push(...pts);
        else {
          if (!claimId(input.id)) return;
          strokes.push({ id: input.id, color: input.color, size: input.size, points: pts.slice() });
        }
        pointCount += pts.length / 2;
      }
      tvOut.soon();
      drawerBackup.soon();
    };

    // Intro bewusst NICHT überspringbar: In dieser Zeit melden die Handys ihre gespielten Begriffe (seen).
    schedule(TIMING.introMs, startTurn, false);
    publish();

    return {
      onPlayerInput(playerId, input) {
        if (!isActive(playerId)) return;
        if (input.type === "seen") {
          seenBy.set(playerId, new Set(unpackSeen(input.ids)));
          return;
        }
        if (input.type === "level") {
          if (playerId === performerId) setReady(input.level);
          return;
        }
        if (phase !== "play") return;
        if (input.type === "report") {
          if (playerId === watchdogId) onReport(input.n);
          return;
        }
        // Alles Weitere darf nur der Darsteller, und nur für den laufenden Begriff.
        if (playerId !== performerId || input.n !== current!.n) return;
        if (input.type === "correct") onCorrect(input.by);
        else if (input.type === "skip") {
          if (skipsLeft === 0) return;
          skipsLeft--;
          closeTerm("skipped");
        } else if (kind === "draw") onDraw(input);
      },

      onPlayerLeave(playerId) {
        if (left.has(playerId)) return;
        left.add(playerId);
        if (phase === "done") return;
        if (activeIds().length < 3) {
          if (phase !== "final") showFinal();
          return;
        }
        const running = phase === "choose" || phase === "ready" || phase === "play";
        // Ohne Darsteller oder ohne jemanden im Team, der raten kann, ist der Auftritt zu Ende.
        const broken = playerId === performerId || (mode === "teams" && !activeIds().some((id) => id !== performerId && teamOf.get(id) === teamOf.get(performerId)));
        if (running && broken) {
          if (phase === "play") endPlay("left");
          else abandonTurn(true);
          return;
        }
        if (playerId === watchdogId) pickWatchdog();
        publish();
      },

      onPlayerConnectionChange(playerId, connected) {
        if (phase === "done") return;
        const needsWatchdog = (phase === "ready" || phase === "play") && ((!connected && playerId === watchdogId) || (connected && watchdogId === null));
        if (needsWatchdog) {
          pickWatchdog();
          publish();
        } else if (connected && isActive(playerId)) ctx.sendToPlayer(playerId, viewFor(playerId));
      },
    };
  },
});
