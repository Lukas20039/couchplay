// Controller-View „Blackjack“ (Hochformat): Chips legen, dann die eigene Hand spielen.
import { preactControllerView, type ControllerComponentProps } from "@couchplay/game-sdk/preact";
import { useEffect, useState } from "preact/hooks";
import { handValue, type Card } from "../cards.js";
import { ACTIONS, AWARDS, OUTCOMES, t } from "../i18n/de.js";
import { CHIP_VALUES, MIN_BET, type BjAction, type BjHand, type BjInput, type BjPlayerView } from "../shared.js";
import { CardFace } from "../ui/card.js";
import { Chip, ChipStack } from "../ui/chip.js";
import { ensureStyles, progress, useServerNow } from "../ui/common.js";
import { CONTROLLER_CSS } from "./styles.js";

type Props = ControllerComponentProps<BjPlayerView, BjInput>;
type Api = Props["api"];
type V<P extends BjPlayerView["phase"]> = Extract<BjPlayerView, { phase: P }>;

function BlackjackController({ view, api, error }: Props) {
  ensureStyles("bj-ctl-css", CONTROLLER_CSS);

  // Vibrieren, wenn man am Zug ist und beim Ergebnis.
  const turn = view?.phase === "bet" || (view?.phase === "play" && view.active >= 0) ? view.phase : null;
  const delta = view?.phase === "result" && view.hands.length > 0 ? view.delta : null;
  useEffect(() => {
    if (turn) api.vibrate(60);
    else if (delta !== null) api.vibrate(delta > 0 ? [60, 40, 60, 40, 120] : 120);
  }, [turn, delta, view?.round]);

  if (!view) {
    return (
      <div class="bj-ctl">
        <p class="bj-msg">{t.controller.loading}</p>
      </div>
    );
  }
  let body;
  switch (view.phase) {
    case "intro":
      body = <p class="bj-msg">{t.controller.intro}</p>;
      break;
    case "bet":
      body = view.bet === null ? <Bet key={view.round} v={view} api={api} failed={error !== null} /> : <Placed bet={view.bet} />;
      break;
    case "deal":
    case "dealer":
      body = <p class="bj-msg">{view.playing ? t.controller.watch : t.controller.satOut}</p>;
      break;
    case "play":
      body = view.hands.length > 0 ? <Play v={view} api={api} failed={error !== null} /> : <p class="bj-msg">{t.controller.satOut}</p>;
      break;
    case "result":
      body = <Result v={view} />;
      break;
    case "final":
      body = (
        <div class="bj-result">
          <strong>{t.controller.finalTitle}</strong>
          <span>{t.controller.standings(view.rank, view.playerCount)}</span>
          <span class="bj-gain">{t.chips(view.chips)}</span>
          {view.awards.map((a) => (
            <span key={a} class="bj-award">
              {AWARDS[a].icon} {AWARDS[a].title}
            </span>
          ))}
        </div>
      );
      break;
  }
  return (
    <div class="bj-ctl" data-testid="bj-controller" data-phase={view.phase}>
      {view.phase !== "intro" && view.phase !== "final" && (
        <div class="bj-top">
          <span>{t.round(view.round, view.total)}</span>
          <span data-testid="bj-chips">{t.chips(view.chips)}</span>
        </div>
      )}
      {body}
    </div>
  );
}

function TimeBar({ v, now }: { v: V<"bet"> | V<"play">; now: number }) {
  return (
    <div class="bj-time" aria-hidden="true">
      <span class={v.endsAt - now < 5_000 ? "is-hurry" : ""} style={{ transform: `scaleX(${1 - progress(now, v.endsAt - v.durationMs, v.endsAt)})` }} />
    </div>
  );
}

// -------------------------------------------------------------------- Setzen

function Bet({ v, api, failed }: { v: V<"bet">; api: Api; failed: boolean }) {
  const [laid, setLaid] = useState<number[]>([]);
  const [sent, setSent] = useState(false);
  const now = useServerNow(api.serverNow, true);
  useEffect(() => {
    if (failed) setSent(false);
  }, [failed]);
  const amount = laid.reduce((a, b) => a + b, 0);
  const send = (n: number): void => {
    setSent(true);
    api.sendInput({ type: "bet", amount: n });
  };
  // Kurz vor Schluss gilt, was schon am Tisch liegt.
  const lastCall = v.endsAt - now < 1_200;
  useEffect(() => {
    if (lastCall && amount > 0 && !sent) send(amount);
  }, [lastCall]);
  const max = Math.floor(v.chips / MIN_BET) * MIN_BET;
  return (
    <>
      <TimeBar v={v} now={now} />
      {v.refill && <p class="bj-note">{t.controller.refill}</p>}
      <div class="bj-spot" data-testid="bj-spot">
        <span>{t.controller.betTitle}</span>
        <div class="bj-spot__stack">{amount > 0 && <ChipStack amount={amount} />}</div>
        <strong>{t.num(amount)}</strong>
      </div>
      <div class="bj-chips">
        {CHIP_VALUES.map((c) => (
          <button key={c} type="button" class="bj-chipbtn" aria-label={t.controller.add(c)} disabled={sent || amount + c > max} onClick={() => setLaid([...laid, c])} data-testid={`bj-chip-${c}`}>
            <Chip value={c} />
          </button>
        ))}
      </div>
      <div class="bj-row">
        <button type="button" class="bj-btn" disabled={sent || laid.length === 0} onClick={() => setLaid(laid.slice(0, -1))}>
          {t.controller.clear}
        </button>
        {v.lastBet > 0 && v.lastBet <= max && (
          <button type="button" class="bj-btn" disabled={sent} onClick={() => setLaid([v.lastBet])} data-testid="bj-repeat">
            {t.controller.repeat(v.lastBet)}
          </button>
        )}
        <button type="button" class="bj-btn" disabled={sent} onClick={() => setLaid([max])}>
          {t.controller.allIn}
        </button>
      </div>
      <button type="button" class="bj-btn bj-btn--main" disabled={sent || amount === 0} onClick={() => send(amount)} data-testid="bj-place">
        {amount === 0 ? t.controller.placeNone : t.controller.place(amount)}
      </button>
      <button type="button" class="bj-link" disabled={sent} onClick={() => send(0)} data-testid="bj-sitout">
        {t.controller.sitOut}
      </button>
    </>
  );
}

function Placed({ bet }: { bet: number }) {
  return (
    <div class="bj-msg bj-msg--col" data-testid="bj-placed">
      {bet > 0 && (
        <div class="bj-spot__stack">
          <ChipStack amount={bet} />
        </div>
      )}
      <strong>{bet > 0 ? t.controller.placed(bet) : t.controller.satOut}</strong>
      <small>{t.controller.waiting}</small>
    </div>
  );
}

// ------------------------------------------------------------------- Spielen

/** Karten nebeneinander, bei vielen enger überlappt; `w` ist die Kartenbreite in px. */
function Cards({ cards, w, max }: { cards: readonly Card[]; w: number; max: number }) {
  const step = cards.length < 2 ? w : Math.min(w * 0.6, (max - w) / (cards.length - 1));
  return (
    <div class="bj-fan" style={{ paddingLeft: `${w - step}px` }}>
      {cards.map((c, i) => (
        <span key={i} class="bj-card" style={{ width: `${w}px`, height: `${w * 1.4}px`, marginLeft: `${step - w}px` }}>
          <CardFace card={c} />
        </span>
      ))}
    </div>
  );
}

function HandBox({ h, title, active, small, children }: { h: BjHand; title: string; active: boolean; small: boolean; children?: preact.ComponentChildren }) {
  const { total, soft } = handValue(h.cards);
  return (
    <div class={`bj-hand ${active ? "is-active" : ""} ${total > 21 ? "is-bust" : ""}`}>
      <div class="bj-hand__head">
        <span>{title}</span>
        <b data-testid="bj-hand-total">{t.total(total, soft && !h.done)}</b>
      </div>
      <Cards cards={h.cards} w={small ? 62 : 92} max={small ? 132 : 270} />
      <span class="bj-hand__bet">{t.controller.bet(h.bet)}</span>
      {children}
    </div>
  );
}

function Play({ v, api, failed }: { v: V<"play">; api: Api; failed: boolean }) {
  const now = useServerNow(api.serverNow, v.active >= 0);
  const hand = v.hands[v.active];
  // Nach dem Antippen sperren, bis der neue Stand da ist.
  const key = `${v.round}-${v.hands.length}-${v.active}-${hand?.cards.length ?? 0}`;
  const [sent, setSent] = useState("");
  useEffect(() => {
    if (failed) setSent("");
  }, [failed]);
  const act = (action: BjAction): void => {
    setSent(key);
    api.sendInput({ type: "act", action, hand: v.active, cards: hand!.cards.length });
  };
  const split = v.hands.length > 1;
  return (
    <>
      {v.active >= 0 && <TimeBar v={v} now={now} />}
      <div class="bj-house">
        <span>{t.controller.dealerShows}</span>
        <Cards cards={[v.dealerCard]} w={44} max={44} />
        <b>{handValue([v.dealerCard]).total}</b>
      </div>
      <div class={`bj-hands ${split ? "is-split" : ""}`}>
        {v.hands.map((h, i) => (
          <HandBox key={i} h={h} title={split ? t.controller.hand(i) : t.controller.yourHand} active={i === v.active} small={split} />
        ))}
      </div>
      {hand ? (
        <div class="bj-actions">
          {v.actions.map((a) => (
            <button key={a} type="button" class={`bj-btn bj-act is-${a}`} disabled={sent === key} onClick={() => act(a)} data-testid={`bj-${a}`}>
              <b>{ACTIONS[a].title}</b>
              <small>{ACTIONS[a].hint}</small>
            </button>
          ))}
        </div>
      ) : (
        <p class="bj-msg bj-msg--done" data-testid="bj-done">
          {doneText(v.hands)}
          <small>{t.controller.waiting}</small>
        </p>
      )}
    </>
  );
}

function doneText(hands: BjHand[]): string {
  if (hands.length > 1) return t.controller.bothDone;
  const h = hands[0]!;
  const { total } = handValue(h.cards);
  return h.blackjack ? t.controller.natural : total > 21 ? t.controller.busted : t.controller.stands(total);
}

// ------------------------------------------------------------------ Ergebnis

function Result({ v }: { v: V<"result"> }) {
  if (v.hands.length === 0) return <p class="bj-msg">{t.controller.satOut}</p>;
  const split = v.hands.length > 1;
  const tone = v.delta > 0 ? "is-good" : v.delta < 0 ? "is-bad" : "";
  return (
    <div class={`bj-result ${tone}`} data-testid="bj-result">
      {!split && <strong>{OUTCOMES[v.hands[0]!.outcome!]}</strong>}
      <span class="bj-gain" data-testid="bj-delta">
        {t.delta(v.delta)}
      </span>
      <div class={`bj-hands ${split ? "is-split" : ""}`}>
        {v.hands.map((h, i) => (
          <HandBox key={i} h={h} title={split ? t.controller.hand(i) : t.controller.yourHand} active={false} small={split}>
            {split && <b>{OUTCOMES[h.outcome!]}</b>}
          </HandBox>
        ))}
      </div>
      <div class="bj-house">
        <span>{t.controller.dealerShows}</span>
        <Cards cards={v.dealer} w={44} max={170} />
        <b>{handValue(v.dealer).total}</b>
      </div>
    </div>
  );
}

export default preactControllerView<BjPlayerView, BjInput>(BlackjackController);
