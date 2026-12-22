// Controller-View „Drüber oder drunter“ (Hochformat): zwei große Rufknöpfe ▲ / ▼, ein Tipp ist sofort fix.
// „Verdoppeln“ ist ein Schalter VOR dem Tippen (einmal je Runde) und geht erst mit dem Tipp an den Server.
// In der Auflösung zeigt das Handy Ergebnis und neuen Punktestand erst nach dem TV-Aufbau (resultAt).
import { preactControllerView, type ControllerComponentProps } from "@couchplay/game-sdk/preact";
import { useEffect, useRef, useState } from "preact/hooks";
import type { Direction } from "../constants.js";
import { formatValue } from "../format.js";
import { t } from "../i18n/de.js";
import { streakBonus } from "../scoring.js";
import { loadSeen, packSeen, rememberSeen } from "../seen.js";
import type { DdInput, DdPlayerView } from "../shared.js";
import { ensureStyles, useServerNow } from "../ui/common.js";
import { CONTROLLER_CSS } from "./styles.js";

type Props = ControllerComponentProps<DdPlayerView, DdInput>;
type V<P extends DdPlayerView["phase"]> = Extract<DdPlayerView, { phase: P }>;

function DrueberDrunterController({ view, api, error }: Props) {
  ensureStyles("dc-ctl-css", CONTROLLER_CSS);
  const now = Math.max(useServerNow(api.serverNow, view?.phase === "reveal"), api.serverNow());

  // Gedächtnis: einmal je Spiel melden, jedes gespielte Thema merken.
  const reported = useRef(false);
  const hasView = view !== null;
  useEffect(() => {
    if (!hasView || reported.current) return;
    reported.current = true;
    api.sendInput({ type: "seen", ids: packSeen(loadSeen(storage())) });
  }, [hasView]);
  const topicId = view?.phase === "topic" ? view.topicId : null;
  useEffect(() => {
    if (topicId) rememberSeen(storage(), topicId);
  }, [topicId]);

  // Einmal pro Auflösung vibrieren, sobald das Ergebnis sichtbar wird.
  const resultShown = view?.phase === "reveal" && now >= view.resultAt;
  const vibrateKey = resultShown ? `${view.round}-${view.step}` : null;
  useEffect(() => {
    if (view?.phase === "reveal" && vibrateKey) api.vibrate(view.result.correct ? [60, 40, 60] : [200]);
  }, [vibrateKey]);

  if (!view) {
    return (
      <div class="dc-ctl">
        <p class="dc-msg">{t.controller.loading}</p>
      </div>
    );
  }
  let body;
  switch (view.phase) {
    case "intro":
      body = <p class="dc-msg">{t.controller.intro}</p>;
      break;
    case "topic":
      body = (
        <div class="dc-center">
          <span class="dc-icon" aria-hidden="true">
            {view.topic.icon}
          </span>
          <small>{t.controller.topicLead}</small>
          <strong>{view.topic.title}</strong>
          <span>{view.topic.question}</span>
        </div>
      );
      break;
    case "tip":
      body = <Tip key={`${view.round}-${view.step}`} v={view} api={api} now={now} rejected={error !== null} />;
      break;
    case "reveal":
      body = resultShown ? <Result v={view} /> : <Wait v={view} />;
      break;
    case "standings":
      body = (
        <div class="dc-center">
          <strong>{t.controller.rank(view.rank, view.playerCount)}</strong>
          <span>{t.controller.roundPoints(view.roundPoints)}</span>
        </div>
      );
      break;
    case "final":
      body = (
        <div class="dc-center" data-testid="dc-final">
          <strong>{t.controller.finalTitle}</strong>
          {!view.solo && <span>{t.controller.rank(view.rank, view.playerCount)}</span>}
          <span class="dc-gain">{t.points(view.score)}</span>
          <span>{t.controller.stats(view.correct, view.played)}</span>
          {view.bestStreak > 1 && <span>{t.controller.bestStreak(view.bestStreak)}</span>}
        </div>
      );
      break;
  }
  const inStep = view.phase === "tip" || view.phase === "reveal";
  const score = view.phase === "reveal" && !resultShown ? view.scoreBefore : view.score;
  return (
    <div class={`dc-ctl dc-ctl--${view.phase}`} data-testid="dc-controller" data-phase={view.phase}>
      <header class="dc-top">
        <span>{view.phase === "intro" ? t.title : inStep ? t.step(view.step, view.steps) : t.round(view.round, view.total)}</span>
        <span data-testid="dc-score">{t.points(score)}</span>
      </header>
      {body}
    </div>
  );
}

function Tip({ v, api, now, rejected }: { v: V<"tip">; api: Props["api"]; now: number; rejected: boolean }) {
  const [double, setDouble] = useState(false);
  const [pending, setPending] = useState<Direction | null>(null);
  // Ref gegen Doppeltipps zwischen zwei Renders.
  const sent = useRef(false);
  useEffect(() => {
    if (!rejected) return;
    sent.current = false;
    setPending(null);
  }, [rejected]);
  const chosen = v.tip?.dir ?? pending;
  const doubled = v.tip ? v.tip.doubled : double;
  const tip = (dir: Direction): void => {
    if (sent.current || chosen) return;
    sent.current = true;
    setPending(dir);
    api.vibrate(25);
    api.sendInput({ type: "tip", dir, double });
  };
  const button = (dir: Direction) => (
    <button
      type="button"
      class={`dc-call dc-call--${dir} ${chosen === dir ? "is-chosen" : ""}`}
      disabled={chosen !== null}
      aria-pressed={chosen === dir}
      data-testid={`dc-${dir}`}
      onClick={() => tip(dir)}
    >
      <span class="dc-call__arrow" aria-hidden="true">
        {t.arrow[dir]}
      </span>
      <span class="dc-call__text">
        <strong>{t.dir[dir]}</strong>
        <small>{v.topic[dir]}</small>
      </span>
      {chosen === dir && doubled && <span class="dc-call__double">{t.double}</span>}
    </button>
  );
  return (
    <>
      <div class="dc-time" aria-hidden="true">
        <Drain key={v.endsAt} remaining={Math.max(0, v.endsAt - now)} durationMs={v.durationMs} />
      </div>
      <h2 class="dc-q" data-testid="dc-question">
        {v.topic.question}
      </h2>
      <div class="dc-pair">
        <div class="dc-item">
          <span class="dc-item__label">{v.known.label}</span>
          <span class="dc-item__value">{formatValue(v.known.value, v.topic.unit)}</span>
        </div>
        <div class="dc-item dc-item--next" data-testid="dc-next">
          <small>{t.controller.nextLabel}</small>
          <span class="dc-item__label">{v.next.label}</span>
          {v.next.note && <small>{v.next.note}</small>}
        </div>
      </div>
      <div class="dc-calls">
        {button("up")}
        {button("down")}
      </div>
      {chosen ? (
        <p class="dc-foot" role="status" data-testid="dc-locked">
          <b>
            {t.controller.yourTip}: {t.dir[chosen]}
          </b>{" "}
          {v.solo ? t.controller.waitingSolo : t.controller.waiting}
        </p>
      ) : v.canDouble ? (
        <button type="button" class={`dc-double ${double ? "is-on" : ""}`} aria-pressed={double} data-testid="dc-double" onClick={() => setDouble(!double)}>
          <strong>
            {t.double} {double ? t.controller.doubleOn : t.controller.double}
          </strong>
          <small>{t.controller.doubleHint}</small>
        </button>
      ) : (
        <p class="dc-foot">{t.controller.doubleUsed}</p>
      )}
      {v.streak > 0 && !chosen && <p class="dc-streak">{t.controller.streak(v.streak, streakBonus(v.streak + 1))}</p>}
    </>
  );
}

function Wait({ v }: { v: V<"reveal"> }) {
  const { dir, doubled } = v.result;
  return (
    <div class="dc-center">
      <strong>{t.controller.watchTv}</strong>
      <span>{dir ? `${t.controller.yourTip}: ${t.arrow[dir]} ${t.dir[dir]}${doubled ? ` ${t.double}` : ""}` : t.controller.noTip}</span>
    </div>
  );
}

function Result({ v }: { v: V<"reveal"> }) {
  const { result } = v;
  return (
    <div class={`dc-center dc-res ${result.correct ? "is-right" : "is-wrong"}`} role="status" data-testid="dc-result">
      <strong>{result.dir === null ? t.controller.noTip : result.correct ? t.controller.right : t.controller.wrong}</strong>
      <span class="dc-gain">{result.points === 0 ? "0" : t.signed(result.points)}</span>
      {result.streak > 1 && <span>{t.controller.streakNow(result.streak)}</span>}
      <span>{t.controller.itIs(v.next.label, formatValue(v.next.value, v.topic.unit))}</span>
      {!v.solo && <span>{t.controller.rank(v.rank, v.playerCount)}</span>}
    </div>
  );
}

/** Ablaufbalken: Startwerte einmal je Frist festhalten. Würde die Animation bei jedem Tick neu gesetzt, rechnet
 *  der Browser die schon verstrichene Zeit gegen die kürzere Restdauer – der Balken liefe schneller als die Uhr. */
function Drain({ remaining, durationMs }: { remaining: number; durationMs: number }) {
  const [start] = useState(() => ({ remaining, share: Math.min(1, remaining / durationMs) }));
  return <span style={{ transform: `scaleX(${start.share})`, animation: `dc-drain ${start.remaining}ms linear forwards` }} />;
}

function storage(): Storage | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

export default preactControllerView<DdPlayerView, DdInput>(DrueberDrunterController);
