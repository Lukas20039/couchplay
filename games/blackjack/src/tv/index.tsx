// TV-View „Blackjack“ (1920×1080, 1rem = 1/60 der Höhe laut tv-web).
// Setzen, Austeilen, Spielen, Dealer und Ergebnis teilen sich denselben Tisch. Nur Darstellung, keine Spielregeln.
import { preactTvView, type TvComponentProps } from "@couchplay/game-sdk/preact";
import type { Player } from "@couchplay/protocol";
import { useState } from "preact/hooks";
import { handValue, isNatural, type Card } from "../cards.js";
import { AWARDS, OUTCOMES, joinNames, t } from "../i18n/de.js";
import { TIMING, type BjHand, type BjPlayerInfo, type BjSeat, type BjTvState } from "../shared.js";
import { CardFace } from "../ui/card.js";
import { ChipStack } from "../ui/chip.js";
import { avatarEmoji, ensureStyles, playerColor, progress, secondsLeft, useServerNow } from "../ui/common.js";
import { Croupier, type Mood } from "./croupier.js";
import { TV_CSS } from "./styles.js";

type S<P extends BjTvState["phase"]> = Extract<BjTvState, { phase: P }>;
type TableState = Extract<BjTvState, { seats: BjSeat[] }>;

function BlackjackTv({ state, api, players }: TvComponentProps<BjTvState>) {
  ensureStyles("bj-tv-css", TV_CSS);
  const ticking = state !== null && "endsAt" in state;
  const now = Math.max(useServerNow(api.serverNow, ticking), api.serverNow());
  if (!state) return <div class="bj-tv" />;
  return (
    <div class={`bj-tv bj-tv--${state.phase}`} data-testid="bj-tv" data-phase={state.phase}>
      <div class="bj-rim" />
      <div class="bj-felt" />
      {state.phase === "intro" ? <Intro s={state} now={now} /> : state.phase === "final" ? <Final s={state} now={now} /> : <Table s={state} now={now} live={players} />}
    </div>
  );
}

const isOffline = (live: readonly Player[], id: string): boolean => live.find((p) => p.id === id)?.connected === false;

function Avatar({ p }: { p: BjPlayerInfo }) {
  return (
    <span class="bj-av" style={{ "--c": playerColor(p.color) }}>
      <span aria-hidden="true">{avatarEmoji(p.avatar)}</span>
    </span>
  );
}

// -------------------------------------------------------------------- Karten

function CardView({ card, delay, flip = false, width, step }: { card: Card | null; delay: number; flip?: boolean; width: number; step: number }) {
  // Die Verzögerung gilt nur für das Austeilen: Beim Einblenden merken, spätere Phasen ändern nichts mehr.
  const [wait] = useState(delay);
  return (
    <span class={`bj-card ${flip ? "is-flip" : ""}`} style={{ width: `${width}rem`, height: `${width * 1.4}rem`, marginLeft: `${step - width}rem`, animationDelay: `${wait}ms` }}>
      <CardFace card={card} />
    </span>
  );
}

/** Aufgefächerte Karten, die nie breiter als `maxWidth` werden. */
function Fan({ cards, width, maxWidth, delayOf, dealer = false }: { cards: ReadonlyArray<Card | null>; width: number; maxWidth: number; delayOf: (i: number) => number; dealer?: boolean }) {
  const step = cards.length < 2 ? width : Math.min(width * 0.46, (maxWidth - width) / (cards.length - 1));
  return (
    <div class="bj-fan" style={{ paddingLeft: `${width - step}rem` }}>
      {cards.map((c, i) => (
        <CardView key={`${i}${c ? "" : "-zu"}`} card={c} delay={delayOf(i)} flip={dealer && i === 1 && c !== null} width={width} step={step} />
      ))}
    </div>
  );
}

// --------------------------------------------------------------------- Tisch

/** Kartenbreite und Platz je Sitz, abhängig von der Anzahl. */
function seatSize(count: number): { col: number; card: number } {
  return { col: Math.min(30, 101 / count), card: count === 1 ? 11 : count <= 3 ? 9.8 : count === 4 ? 8.4 : count === 5 ? 7.4 : count === 6 ? 6.6 : 5.8 };
}

function dealerMood(s: TableState): Mood {
  if (s.phase !== "result") return "calm";
  const sum = s.seats.reduce((n, x) => n + (x.delta ?? 0), 0);
  return sum > 0 ? "sad" : sum < 0 ? "happy" : "calm";
}

function statusText(s: TableState): string {
  switch (s.phase) {
    case "bet":
      return t.tv.betTitle;
    case "deal":
      return t.tv.dealTitle;
    case "play":
      return t.tv.playTitle;
    case "dealer":
      return t.tv.dealerTitle;
    case "result": {
      const cards = s.dealer as Card[];
      const { total } = handValue(cards);
      return isNatural(cards) ? t.tv.dealerNatural : total > 21 ? t.tv.dealerBust : t.tv.dealerHas(total);
    }
  }
}

function Table({ s, now, live }: { s: TableState; now: number; live: readonly Player[] }) {
  const open = s.dealer.filter((c): c is Card => c !== null);
  const value = handValue(open);
  const betting = s.seats.filter((x) => x.hands.length > 0);
  // Reihenfolge wie beim echten Austeilen: reihum, zuletzt der Dealer, zweimal.
  const delay = (seat: number, card: number): number => (s.phase === "deal" && card < 2 ? (card * (betting.length + 1) + seat) * TIMING.dealCardMs : 0);
  const secs = "endsAt" in s ? secondsLeft(s.endsAt, now) : null;
  const { col, card } = seatSize(s.seats.length);
  const mid = (s.seats.length - 1) / 2;
  return (
    <>
      <FeltText />
      <span class="bj-round">{t.round(s.round, s.total)}</span>
      {secs !== null && "endsAt" in s && (
        <span class={`bj-clock ${secs <= 5 ? "is-hurry" : ""}`} role="timer" aria-label={t.tv.secondsLeft(secs)} data-testid="bj-clock">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="50" r="44" />
            <circle class="bj-clock__run" cx="50" cy="50" r="44" stroke-dasharray="276.5" stroke-dashoffset={276.5 * progress(now, s.endsAt - s.durationMs, s.endsAt)} transform="rotate(-90 50 50)" />
          </svg>
          <b>{secs}</b>
        </span>
      )}
      <Shoe />
      <div class="bj-dealer" data-testid="bj-dealer">
        <Croupier mood={dealerMood(s)} />
        <div class="bj-dealer__cards">
          {s.dealer.length === 0 ? (
            <>
              <span class="bj-slot" />
              <span class="bj-slot" />
            </>
          ) : (
            <Fan key={s.round} cards={s.dealer} width={8.4} maxWidth={26} delayOf={(i) => delay(betting.length, i)} dealer />
          )}
          {s.dealer.length > 0 && s.phase !== "deal" && (
            <b class={`bj-total bj-total--dealer ${value.total > 21 ? "is-bust" : ""}`} data-testid="bj-dealer-total">
              {t.total(value.total, value.soft && s.phase === "play")}
            </b>
          )}
        </div>
      </div>
      <p class={`bj-status bj-status--${s.phase}`} role="status" key={s.phase} data-testid="bj-status">
        {statusText(s)}
        {s.phase === "bet" && <small>{t.tv.betHint}</small>}
      </p>
      <div class={`bj-seats ${s.seats.length > 6 ? "is-dense" : ""}`}>
        {s.seats.map((x, i) => (
          <Seat
            key={x.id}
            x={x}
            s={s}
            col={col}
            card={card}
            lift={mid === 0 ? 0 : ((i - mid) / mid) ** 2 * (s.seats.length > 2 ? 2.6 : 0)}
            delay={(c) => delay(betting.indexOf(x), c)}
            off={isOffline(live, x.id)}
          />
        ))}
      </div>
    </>
  );
}

function Seat({ x, s, col, card, lift, delay, off }: { x: BjSeat; s: TableState; col: number; card: number; lift: number; delay: (card: number) => number; off: boolean }) {
  const split = x.hands.length > 1;
  const side = split && col >= 20;
  const width = split ? (side ? (col > 24 ? 7.4 : 6) : 5.1) : card;
  const maxWidth = side ? col / 2 - 1 : col - 1.2;
  const bet = s.phase === "bet" ? x.bet : x.hands.reduce((n, h) => n + h.bet, 0);
  const thinking = s.phase === "play" && x.active >= 0;
  const sitsOut = s.phase === "bet" ? x.ready && x.bet === 0 : x.hands.length === 0;
  return (
    <div
      class={`bj-seat ${thinking ? "is-thinking" : ""} ${sitsOut ? "is-out" : ""} ${off ? "is-off" : ""} ${s.phase === "bet" && x.ready ? "is-ready" : ""} ${x.delta !== null && x.delta > 0 ? "is-winner" : ""}`}
      style={{ width: `${col}rem`, transform: `translateY(${-lift}rem)`, "--c": playerColor(x.color) }}
      data-testid={`bj-seat-${x.id}`}
    >
      <div class={`bj-hands ${side ? "is-side" : ""}`}>
        {x.hands.map((h, i) => (
          <Hand key={`${s.round}-${i}`} h={h} width={width} maxWidth={maxWidth} delay={delay} active={thinking && split && x.active === i} showTotal={s.phase !== "deal"} />
        ))}
        {x.hands.length === 0 && <span class="bj-slot bj-slot--seat" style={{ width: `${card}rem`, height: `${card * 1.4}rem` }} />}
      </div>
      <div class="bj-bet">
        {x.delta !== null ? (
          <strong class={`bj-delta ${x.delta > 0 ? "is-plus" : x.delta < 0 ? "is-minus" : ""}`}>{t.delta(x.delta)}</strong>
        ) : bet > 0 ? (
          <>
            <span class="bj-bet__stack">
              <ChipStack amount={bet} />
            </span>
            <b>{t.num(bet)}</b>
          </>
        ) : (
          sitsOut && <span>{t.tv.sitsOut}</span>
        )}
      </div>
      <div class="bj-plaque">
        <Avatar p={x} />
        <span class="bj-plaque__text">
          <b>{x.name}</b>
          <span>{t.num(x.chips)}</span>
        </span>
      </div>
    </div>
  );
}

function Hand({ h, width, maxWidth, delay, active, showTotal }: { h: BjHand; width: number; maxWidth: number; delay: (card: number) => number; active: boolean; showTotal: boolean }) {
  const { total, soft } = handValue(h.cards);
  return (
    <div class={`bj-hand ${active ? "is-active" : ""} ${h.outcome ? `is-${h.outcome}` : total > 21 ? "is-bust" : ""} ${h.blackjack && showTotal ? "is-natural" : ""}`}>
      <Fan cards={h.cards} width={width} maxWidth={maxWidth} delayOf={delay} />
      {showTotal && !h.outcome && <b class={`bj-total ${total > 21 ? "is-bust" : total === 21 ? "is-best" : ""}`}>{h.blackjack ? OUTCOMES.blackjack : t.total(total, soft && !h.done)}</b>}
      {h.outcome && <b class={`bj-ribbon is-${h.outcome}`}>{OUTCOMES[h.outcome]}</b>}
    </div>
  );
}

/** Kartenschlitten rechts oben, aus dem die Karten kommen. */
const Shoe = () => (
  <svg class="bj-shoe" viewBox="0 0 160 110" aria-hidden="true">
    <path d="M18 30 L120 12 L150 40 L150 92 L50 104 L18 78Z" fill="#14161f" />
    <path d="M18 30 L120 12 L150 40 L50 56Z" fill="#2c3040" />
    <path d="M26 31 L116 15 L122 20 L34 37Z M36 39 L124 22 L130 28 L44 45Z" fill="#fffdf6" opacity=".9" />
    <path d="M50 56 L150 40 L150 92 L50 104Z" fill="#1d2130" stroke="#c9973a" stroke-width="2" />
    <path d="M18 30 L50 56 L50 104 L18 78Z" fill="#c9973a" />
    <path d="M24 46 L42 60 L42 90 L24 75Z" fill="#8f1630" stroke="#fffdf6" stroke-width="2.5" />
  </svg>
);

/** Aufdruck am Filz, im Bogen. */
const FeltText = () => (
  <svg class="bj-print" viewBox="0 0 1000 150" aria-hidden="true">
    <defs>
      <path id="bj-arc-a" d="M60 20 Q500 120 940 20" />
      <path id="bj-arc-b" d="M100 66 Q500 156 900 66" />
    </defs>
    <path d="M40 -16 Q500 84 960 -16 M90 84 Q500 174 910 84" fill="none" stroke="#e7c873" stroke-width="2" opacity=".45" />
    <text font-size="36" font-weight="900" letter-spacing="7" fill="#e7c873" text-anchor="middle">
      <textPath href="#bj-arc-a" startOffset="50%">
        {t.tv.feltTop}
      </textPath>
    </text>
    <text font-size="22" font-weight="700" letter-spacing="3" fill="#d9f2e2" text-anchor="middle" opacity=".75">
      <textPath href="#bj-arc-b" startOffset="50%">
        {t.tv.feltBottom}
      </textPath>
    </text>
  </svg>
);

// ------------------------------------------------------------ Intro und Ende

function Intro({ s, now }: { s: S<"intro">; now: number }) {
  return (
    <div class="bj-center">
      <div class="bj-hero">
        <div class="bj-hero__cards">
          <CardView card="AS" delay={200} width={9.5} step={9.5} />
          <CardView card="KH" delay={450} width={9.5} step={5.5} />
        </div>
        <div>
          <h1 class="bj-title">{t.title}</h1>
          <p class="bj-lead">{t.tv.lead}</p>
        </div>
        <Croupier mood="happy" />
      </div>
      <ol class="bj-rules">
        {t.tv.rules(s.startChips).map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ol>
      <p class="bj-starts">
        {t.tv.startsIn} <b>{secondsLeft(s.endsAt, now)}</b>
      </p>
      <div class="bj-guests">
        {s.players.map((p) => (
          <span key={p.id} class="bj-guest">
            <Avatar p={p} />
            <small>{p.name}</small>
          </span>
        ))}
      </div>
    </div>
  );
}

function Final({ s, now }: { s: S<"final">; now: number }) {
  const byId = new Map(s.players.map((p) => [p.id, p]));
  return (
    <div class="bj-center">
      <h1 class="bj-title bj-title--mid">{t.tv.final}</h1>
      <ol class={`bj-list ${s.players.length > 5 ? "is-dense" : ""}`}>
        {s.players.map((p, i) => (
          <li key={p.id} class={`bj-rank ${p.rank === 1 ? "is-first" : ""} ${p.left ? "is-left" : ""}`} style={{ animationDelay: `${i * 90}ms` }}>
            <span class="bj-rank__no">{t.rank(p.rank)}</span>
            <Avatar p={p} />
            <span class="bj-rank__name">
              {p.name}
              {p.left && <small> ({t.tv.left})</small>}
            </span>
            <span class="bj-rank__stack">
              <ChipStack amount={p.chips} />
            </span>
            <span class="bj-rank__score">{t.chips(p.chips)}</span>
          </li>
        ))}
      </ol>
      <div class="bj-awards" data-testid="bj-awards">
        {s.awards.map((a) => (
          <div key={a.kind} class="bj-award">
            <span class="bj-award__icon" aria-hidden="true">
              {AWARDS[a.kind].icon}
            </span>
            <span class="bj-award__text">
              <b>{AWARDS[a.kind].title}</b>
              <span>{joinNames(a.playerIds.map((id) => byId.get(id)?.name ?? ""))}</span>
              <small>{AWARDS[a.kind].detail(a.count)}</small>
            </span>
          </div>
        ))}
      </div>
      <div class="bj-timebar" role="progressbar" aria-label={t.tv.finalProgress}>
        <span style={{ transform: `scaleX(${progress(now, s.endsAt - s.durationMs, s.endsAt)})` }} />
      </div>
    </div>
  );
}

export default preactTvView<BjTvState>(BlackjackTv);
