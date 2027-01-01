// Serverlogik „Blackjack“ (server-authoritative), 1–8 Spieler gegen den Dealer.
// Ablauf: intro → (bet → deal → play → dealer → result)* → final → ctx.end()
// bet:    Alle setzen gleichzeitig. Wer nichts setzt, setzt die Runde aus.
// deal:   Zwei Karten für alle, der Dealer zeigt eine. Hat er einen Blackjack, folgt sofort das Aufdecken.
// play:   Alle entscheiden gleichzeitig (Karte, Halten, Verdoppeln, einmal Teilen). Wer zu lange braucht, hält.
// dealer: Dealer deckt auf und zieht bis 17, aber nur, wenn noch eine Hand auf ihn wartet.
// Regeln: 6 Pakete, Dealer hält auf jeder 17, Blackjack zahlt 3:2, Verdoppeln auch nach dem Teilen,
// geteilte Asse bekommen je eine Karte, 21 nach dem Teilen ist kein Blackjack.
import { defineGame, type GameContext, type TimerId } from "@couchplay/game-sdk";
import type { PlayerId, SettingsValues } from "@couchplay/protocol";
import manifest from "../../manifest.json" with { type: "json" };
import { buildShoe, cardValue, handValue, isBust, isNatural, rankOf, type Card } from "../cards.js";
import {
  DEALER_STANDS,
  DECKS,
  MIN_BET,
  REFILL,
  TIMING,
  type BjAction,
  type BjAward,
  type BjAwardKind,
  type BjHand,
  type BjInput,
  type BjPlayerInfo,
  type BjPlayerView,
  type BjResultData,
  type BjSeat,
  type BjSettings,
  type BjTvState,
} from "../shared.js";
import { BjInputSchema } from "./input.js";

type Ctx = GameContext<BjSettings, BjTvState, BjPlayerView>;
type Phase = BjTvState["phase"] | "done";

export function parseBjSettings(values: SettingsValues): BjSettings {
  const num = (v: unknown, fallback: number, min: number, max: number): number =>
    typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : fallback;
  return {
    rounds: num(values.rounds, 8, 3, 20),
    startChips: num(values.startChips, 1000, 200, 2000),
    seconds: num(values.seconds, 30, 15, 60),
  };
}

interface PlayerState {
  chips: number;
  rank: number;
  left: boolean;
  /** Einsatz dieser Runde; null = noch nicht entschieden. */
  bet: number | null;
  lastBet: number;
  refill: boolean;
  hands: BjHand[];
  delta: number;
  /** Statistik für die Auszeichnungen. */
  naturals: number;
  biggest: number;
  busts: number;
}

/** Auszahlung inklusive Einsatz. */
export function payout(hand: Pick<BjHand, "bet" | "outcome">): number {
  switch (hand.outcome) {
    case "blackjack":
      return hand.bet * 2.5;
    case "win":
      return hand.bet * 2;
    case "push":
      return hand.bet;
    default:
      return 0;
  }
}

export function judge(hand: Pick<BjHand, "cards" | "blackjack">, dealer: readonly Card[]): NonNullable<BjHand["outcome"]> {
  if (isBust(hand.cards)) return "bust";
  const dealerNatural = isNatural(dealer);
  if (hand.blackjack) return dealerNatural ? "push" : "blackjack";
  if (dealerNatural) return "lose";
  const own = handValue(hand.cards).total;
  const house = handValue(dealer).total;
  return house > 21 || own > house ? "win" : own === house ? "push" : "lose";
}

export default defineGame<BjSettings, BjInput, BjTvState, BjPlayerView>({
  manifest,
  inputSchema: BjInputSchema,
  parseSettings: parseBjSettings,
  createGame(ctx: Ctx) {
    const { settings } = ctx;
    const total = settings.rounds;
    const thinkMs = settings.seconds * 1000;

    const players = new Map<PlayerId, PlayerState>(
      ctx.players.map((p) => [
        p.id,
        { chips: settings.startChips, rank: 1, left: false, bet: null, lastBet: 0, refill: false, hands: [], delta: 0, naturals: 0, biggest: 0, busts: 0 },
      ]),
    );
    const state = (id: PlayerId): PlayerState => players.get(id)!;

    let phase: Phase = "intro";
    let round = -1;
    let endsAt = 0;
    let durationMs: number = TIMING.introMs;
    let timer: TimerId | null = null;
    let shoe: Card[] = [];
    let dealer: Card[] = [];
    let holeOpen = false;
    /** Alle haben entschieden, die Karten bleiben noch kurz liegen. */
    let settling = false;
    let awards: BjAward[] = [];

    const drawCard = (): Card => {
      if (shoe.length === 0) shoe = ctx.rng.shuffle(buildShoe(DECKS));
      return shoe.pop()!;
    };

    /** Zustände sind Momentaufnahmen, die Hände hier ändern sich weiter. */
    const copyHands = (s: PlayerState): BjHand[] => s.hands.map((h) => ({ ...h, cards: [...h.cards] }));

    const activeHand = (s: PlayerState): number => s.hands.findIndex((h) => !h.done);

    const recomputeRanks = (): void => {
      const sorted = [...players.values()].sort((a, b) => b.chips - a.chips);
      sorted.forEach((s, i) => {
        const prev = sorted[i - 1];
        s.rank = prev && prev.chips === s.chips ? prev.rank : i + 1;
      });
    };

    const info = (id: PlayerId): BjPlayerInfo => {
      const { name, avatar, color } = ctx.players.find((p) => p.id === id)!;
      const { chips, rank, left } = state(id);
      return { id, name, avatar, color, chips, rank, left };
    };
    const ranked = (): BjPlayerInfo[] => ctx.players.map((p) => info(p.id)).sort((a, b) => a.rank - b.rank);

    const actionsFor = (s: PlayerState): BjAction[] => {
      const hand = s.hands[activeHand(s)];
      if (!hand) return [];
      const out: BjAction[] = ["hit", "stand"];
      if (hand.cards.length === 2 && s.chips >= hand.bet) {
        out.push("double");
        if (s.hands.length === 1 && cardValue(hand.cards[0]!) === cardValue(hand.cards[1]!)) out.push("split");
      }
      return out;
    };

    const tvState = (): BjTvState => {
      const base = { round: Math.max(0, round), total };
      if (phase === "intro") return { ...base, phase, endsAt, durationMs, startChips: settings.startChips, players: ranked() };
      if (phase === "final" || phase === "done") return { ...base, phase: "final", endsAt, durationMs, players: ranked(), awards };
      const table = {
        ...base,
        // Feste Sitzordnung: wer geht, macht Platz.
        seats: ctx.players
          .filter((p) => !state(p.id).left)
          .map((p): BjSeat => {
            const s = state(p.id);
            return {
              ...info(p.id),
              bet: s.bet ?? 0,
              hands: copyHands(s),
              active: phase === "play" ? activeHand(s) : -1,
              ready: s.bet !== null,
              delta: phase === "result" && s.hands.length > 0 ? s.delta : null,
            };
          }),
        dealer: dealer.map((c, i) => (i === 1 && !holeOpen ? null : c)),
      };
      if (phase === "bet" || phase === "play") return { ...table, phase, endsAt, durationMs };
      return { ...table, phase };
    };

    const viewFor = (id: PlayerId): BjPlayerView => {
      const s = state(id);
      const base = { round: Math.max(0, round), total, chips: s.chips, rank: s.rank, playerCount: ctx.players.length };
      switch (phase) {
        case "intro":
          return { ...base, phase };
        case "bet":
          return { ...base, phase, endsAt, durationMs, bet: s.bet, lastBet: s.lastBet, refill: s.refill };
        case "deal":
        case "dealer":
          return { ...base, phase, playing: s.hands.length > 0 };
        case "play":
          return { ...base, phase, endsAt, durationMs, hands: copyHands(s), active: activeHand(s), dealerCard: dealer[0]!, actions: actionsFor(s) };
        case "result":
          return { ...base, phase, hands: copyHands(s), dealer: [...dealer], delta: s.delta };
        case "final":
        case "done":
          return { ...base, phase: "final", awards: awards.filter((a) => a.playerIds.includes(id)).map((a) => a.kind) };
      }
    };

    const publish = (): void => {
      ctx.broadcastTv(tvState());
      ctx.sendToAllPlayers((p) => viewFor(p.id));
    };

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
      durationMs = ms;
    };

    // ---------------------------------------------------------------- Phasen

    const startRound = (): void => {
      if (round + 1 >= total || ctx.activePlayerIds().length === 0) return showFinal();
      round++;
      dealer = [];
      holeOpen = false;
      settling = false;
      if (shoe.length < (DECKS * 52) / 4) shoe = ctx.rng.shuffle(buildShoe(DECKS));
      for (const s of players.values()) {
        s.bet = null;
        s.hands = [];
        s.delta = 0;
        // Niemand scheidet aus: Wer pleite ist, bekommt Chips vom Haus.
        s.refill = !s.left && s.chips < MIN_BET;
        if (s.refill) s.chips += REFILL;
      }
      recomputeRanks();
      phase = "bet";
      schedule(thinkMs, deal, false);
      publish();
    };

    const deal = (): void => {
      if (phase !== "bet") return;
      const betting = ctx.activePlayerIds().filter((id) => (state(id).bet ?? 0) > 0);
      // Niemand setzt: gleich die nächste Runde.
      if (betting.length === 0) return startRound();
      for (const id of betting) state(id).hands = [{ cards: [], bet: state(id).bet!, doubled: false, done: false, blackjack: false, outcome: null }];
      for (let i = 0; i < 2; i++) {
        for (const id of betting) state(id).hands[0]!.cards.push(drawCard());
        dealer.push(drawCard());
      }
      for (const id of betting) {
        const s = state(id);
        const hand = s.hands[0]!;
        if (!isNatural(hand.cards)) continue;
        hand.blackjack = true;
        hand.done = true;
        s.naturals++;
      }
      phase = "deal";
      schedule(TIMING.dealBaseMs + (betting.length + 1) * 2 * TIMING.dealCardMs, startPlay, true);
      publish();
    };

    const startPlay = (): void => {
      if (phase !== "deal") return;
      // Der Dealer schaut nach: Mit Blackjack ist die Runde sofort entschieden.
      if (isNatural(dealer) || [...players.values()].every((s) => activeHand(s) < 0)) return startDealer();
      phase = "play";
      schedule(thinkMs, startDealer, false);
      publish();
    };

    const startDealer = (): void => {
      if (phase !== "play" && phase !== "deal") return;
      for (const s of players.values()) for (const h of s.hands) h.done = true;
      phase = "dealer";
      holeOpen = true;
      schedule(TIMING.dealerStepMs, dealerStep, false);
      publish();
    };

    /** Zieht der Dealer noch? Nicht, wenn alle überkauft sind oder nur noch Blackjacks liegen. */
    const dealerMustDraw = (): boolean =>
      handValue(dealer).total < DEALER_STANDS && [...players.values()].some((s) => s.hands.some((h) => !h.blackjack && !isBust(h.cards)));

    const dealerStep = (): void => {
      if (phase !== "dealer") return;
      if (!dealerMustDraw()) return showResult();
      dealer.push(drawCard());
      schedule(TIMING.dealerStepMs, dealerStep, false);
      publish();
    };

    const showResult = (): void => {
      for (const s of players.values()) {
        if (s.left || s.hands.length === 0) continue;
        let paid = 0;
        let staked = 0;
        for (const h of s.hands) {
          h.outcome = judge(h, dealer);
          if (h.outcome === "bust") s.busts++;
          paid += payout(h);
          staked += h.bet;
        }
        s.chips += paid;
        s.delta = paid - staked;
        s.biggest = Math.max(s.biggest, s.delta);
      }
      recomputeRanks();
      phase = "result";
      schedule(TIMING.resultMs, startRound, true);
      publish();
    };

    const showFinal = (): void => {
      if (phase === "final" || phase === "done") return;
      phase = "final";
      recomputeRanks();
      const award = (kind: BjAwardKind): BjAward[] => {
        const active = ctx.players.filter((p) => !state(p.id).left);
        const count = Math.max(0, ...active.map((p) => state(p.id)[kind]));
        return count === 0 ? [] : [{ kind, count, playerIds: active.filter((p) => state(p.id)[kind] === count).map((p) => p.id) }];
      };
      awards = [...award("naturals"), ...award("biggest"), ...award("busts")];
      schedule(TIMING.finalMs, finish, true);
      publish();
    };

    const finish = (): void => {
      if (phase === "done") return;
      phase = "done";
      const infos = ranked();
      const data: BjResultData = { awards, players: infos.map(({ id, name, chips, rank, left }) => ({ id, name, chips, rank, left })) };
      ctx.end({ ranking: infos.map((p) => ({ playerId: p.id, score: p.chips, rank: p.rank })), data });
    };

    /** Weiter, sobald alle Verbundenen entschieden haben. */
    const checkAllDone = (): void => {
      const connected = ctx.activePlayerIds().filter((id) => ctx.isConnected(id));
      if (phase === "bet") {
        if (connected.length > 0 && connected.every((id) => state(id).bet !== null)) deal();
      } else if (phase === "play" && !settling) {
        const open = ctx.activePlayerIds().filter((id) => activeHand(state(id)) >= 0);
        // Auf Getrennte wartet niemand: Sie halten, sobald alle Verbundenen fertig sind.
        if (open.length > 0 && (connected.length === 0 || open.some((id) => ctx.isConnected(id)))) return;
        settling = true;
        schedule(TIMING.settleMs, startDealer, false);
        publish();
      }
    };

    /** Zeit verlängern, ohne den Zeitbalken wieder auf voll springen zu lassen. */
    const extendPlay = (): void => {
      schedule(TIMING.graceMs, startDealer, false);
      durationMs = thinkMs;
    };

    const act = (id: PlayerId, input: Extract<BjInput, { type: "act" }>): void => {
      const s = state(id);
      if (phase !== "play" || settling || input.hand !== activeHand(s)) return;
      const hand = s.hands[input.hand]!;
      if (hand.cards.length !== input.cards || !actionsFor(s).includes(input.action)) return;
      switch (input.action) {
        case "hit":
          hand.cards.push(drawCard());
          break;
        case "stand":
          hand.done = true;
          break;
        case "double":
          s.chips -= hand.bet;
          hand.bet *= 2;
          hand.doubled = true;
          hand.cards.push(drawCard());
          hand.done = true;
          break;
        case "split": {
          s.chips -= hand.bet;
          const aces = rankOf(hand.cards[0]!) === "A";
          s.hands = hand.cards.map((c) => ({ cards: [c, drawCard()], bet: hand.bet, doubled: false, done: aces, blackjack: false, outcome: null }));
          break;
        }
      }
      // Mit 21 oder mehr gibt es nichts mehr zu entscheiden.
      for (const h of s.hands) if (handValue(h.cards).total >= 21) h.done = true;
      if (activeHand(s) >= 0 && endsAt - ctx.now() < TIMING.graceMs) extendPlay();
      publish();
      checkAllDone();
    };

    schedule(TIMING.introMs, startRound, true);
    publish();

    return {
      onPlayerInput(playerId, input) {
        const s = state(playerId);
        if (s.left) return;
        if (input.type === "act") return act(playerId, input);
        if (phase !== "bet" || s.bet !== null || input.amount > s.chips) return;
        s.bet = input.amount;
        s.chips -= input.amount;
        if (input.amount > 0) s.lastBet = input.amount;
        ctx.broadcastTv(tvState());
        ctx.sendToPlayer(playerId, viewFor(playerId));
        checkAllDone();
      },

      onPlayerLeave(playerId) {
        const s = players.get(playerId);
        if (!s || s.left) return;
        s.left = true;
        // Der Einsatz bleibt beim Haus.
        s.hands = [];
        if (ctx.activePlayerIds().length === 0) return showFinal();
        publish();
        checkAllDone();
      },

      onPlayerConnectionChange(playerId, connected) {
        if (connected) ctx.sendToPlayer(playerId, viewFor(playerId));
        else checkAllDone();
      },
    };
  },
});
