// Controller-View „Einer bleibt übrig“ (Hochformat).
// Das Eingabefeld bleibt die ganze Runde über stehen: So geht die System-Tastatur nicht bei jedem Zug auf und zu, und
// man kann vortippen, solange andere dran sind. Senden geht nur im eigenen Zug. Eine angenommene Antwort leert das
// Feld, eine abgelehnte bleibt markiert stehen, damit man sie ausbessern oder gleich überschreiben kann.
// Merkt sich gespielte Kategorien (seen.ts), damit dieselbe Runde sie nicht so bald wieder bekommt.
import { preactControllerView, type ControllerComponentProps } from "@couchplay/game-sdk/preact";
import { useEffect, useRef, useState } from "preact/hooks";
import { ANSWER_MAX } from "../constants.js";
import { AWARDS, GROUP_LABELS, t } from "../i18n/de.js";
import { cleanAnswer, isCheckable } from "../normalize.js";
import { loadSeen, packSeen, rememberSeen } from "../seen.js";
import type { EbInput, EbPlayerView } from "../shared.js";
import { avatarEmoji, ensureStyles, playerColor, secondsLeft, useServerNow } from "../ui/common.js";
import { CONTROLLER_CSS } from "./styles.js";

type Props = ControllerComponentProps<EbPlayerView, EbInput>;
type V<P extends EbPlayerView["phase"]> = Extract<EbPlayerView, { phase: P }>;
type Feedback = NonNullable<V<"play">["feedback"]>;

function EinerBleibtController({ view, api, error }: Props) {
  ensureStyles("eb-ctl-css", CONTROLLER_CSS);
  const running = view?.phase === "play" && view.turn !== null;
  const now = Math.max(useServerNow(api.serverNow, running), api.serverNow());

  // Gedächtnis: einmal je Spiel melden, jede gespielte Kategorie merken.
  const reported = useRef(false);
  const hasView = view !== null;
  useEffect(() => {
    if (!hasView || reported.current) return;
    reported.current = true;
    api.sendInput({ type: "seen", ids: packSeen(loadSeen(storage())) });
  }, [hasView]);
  const categoryId = view?.phase === "play" ? view.category.id : null;
  useEffect(() => {
    if (categoryId) rememberSeen(storage(), categoryId);
  }, [categoryId]);

  // Kräftig melden, wenn man drankommt.
  const myTurn = view?.phase === "play" && view.turn?.mine ? view.turn.id : null;
  useEffect(() => {
    if (myTurn !== null) api.vibrate([80, 60, 80]);
  }, [myTurn]);

  if (!view) {
    return (
      <div class="eb-ctl">
        <p class="eb-msg">{t.controller.loading}</p>
      </div>
    );
  }
  let body;
  switch (view.phase) {
    case "intro":
      body = (
        <p class="eb-msg">
          <span class="eb-msg__icon" aria-hidden="true">
            🪑
          </span>
          {t.controller.intro}
        </p>
      );
      break;
    case "play":
      body = view.place === null ? <Play key={`p${view.round}`} v={view} api={api} now={now} failed={error !== null} /> : <Out v={view} place={view.place} />;
      break;
    case "roundEnd":
      body = (
        <div class={`eb-result ${view.survived ? "is-good" : ""}`} role="status" data-testid="eb-result">
          <strong>{view.survived ? t.controller.survived : t.controller.roundPlace(view.place)}</strong>
          {view.survived && view.reason === "complete" && <span>{t.controller.complete}</span>}
          <span class="eb-gain">{t.plus(view.points)}</span>
          {view.counters > 0 && <span>{t.controller.counters(view.counters)}</span>}
          <span>{t.controller.standings(view.rank, view.playerCount)}</span>
        </div>
      );
      break;
    case "final":
      body = (
        <div class="eb-result" data-testid="eb-result">
          <strong>{t.controller.finalTitle}</strong>
          <span>{t.controller.standings(view.rank, view.playerCount)}</span>
          <span class="eb-gain">{t.points(view.score)}</span>
          <span>{t.controller.finalStats(view.answers)}</span>
          {view.awards.map((a) => (
            <span key={a} class="eb-award">
              {AWARDS[a].icon} {AWARDS[a].title}
            </span>
          ))}
        </div>
      );
      break;
  }
  return (
    <div class={`eb-ctl eb-ctl--${view.phase} ${myTurn !== null ? "is-mine" : ""}`} data-testid="eb-controller" data-phase={view.phase} data-turn={myTurn !== null ? "1" : "0"}>
      <header class="eb-top">
        <span>{view.phase === "intro" ? t.title : t.round(view.round, view.total)}</span>
        <span>{t.points(view.score)}</span>
      </header>
      {body}
    </div>
  );
}

/** Ablaufbalken: Startwerte einmal je Frist festhalten, sonst liefe die Animation schneller als die Uhr. */
function Drain({ remaining, durationMs }: { remaining: number; durationMs: number }) {
  const [start] = useState(() => ({ remaining, share: durationMs > 0 ? Math.min(1, remaining / durationMs) : 0 }));
  return <span style={{ transform: `scaleX(${start.share})`, animation: `eb-drain ${start.remaining}ms linear forwards` }} />;
}

function Category({ v }: { v: V<"play"> }) {
  return (
    <div class="eb-cat">
      <small>
        {GROUP_LABELS[v.category.group]}
        {v.category.hint && ` · ${v.category.hint}`}
      </small>
      <h2 data-testid="eb-category">{v.category.title}</h2>
    </div>
  );
}

const Last = ({ v }: { v: V<"play"> }) => (v.last ? <p class="eb-last">{t.controller.last(v.last.text, v.last.name)}</p> : null);

function feedbackText(f: Feedback): { text: string; tone: "good" | "bad" | "warn" } | null {
  switch (f.kind) {
    case "ok":
      return { text: f.counter ? t.controller.counter(f.text) : t.controller.ok(f.text), tone: "good" };
    case "dup":
    case "unknown":
    case "unclear":
      return { text: t.controller[f.kind](f.text), tone: "warn" };
    case "timeout":
    case "giveup":
      return { text: t.controller[f.kind], tone: "bad" };
    case "pass":
      return { text: t.controller.pass, tone: "good" };
    case "left":
      return null;
  }
}

function Play({ v, api, now, failed }: { v: V<"play">; api: Props["api"]; now: number; failed: boolean }) {
  const [text, setText] = useState("");
  /** Abgeschickt, Antwort des Servers steht noch aus (verhindert Doppelsendungen). */
  const [pending, setPending] = useState(false);
  const [menu, setMenu] = useState<"none" | "pass" | "giveup">("none");
  const input = useRef<HTMLInputElement>(null);
  const turn = v.turn;
  const mine = turn?.mine ?? false;
  const turnId = turn?.id ?? null;

  const seq = v.feedback?.seq ?? 0;
  const kind = v.feedback?.kind;
  useEffect(() => {
    setPending(false);
    if (seq === 0) return;
    if (kind === "ok") {
      setText("");
      api.vibrate(40);
    } else if (kind === "dup" || kind === "unknown" || kind === "unclear") {
      api.vibrate(150);
      input.current?.select();
    } else if (kind === "timeout" || kind === "giveup") {
      setText("");
    }
  }, [seq]);
  useEffect(() => {
    setPending(false);
    setMenu("none");
    // Nur wirksam, wo der Browser es ohne Tippen erlaubt; sonst tippt man selbst ins Feld.
    if (mine) input.current?.focus({ preventScroll: true });
  }, [turnId]);
  useEffect(() => {
    if (failed) setPending(false);
  }, [failed]);

  const clean = cleanAnswer(text);
  const canSend = mine && !pending && isCheckable(clean);
  const submit = (e: Event): void => {
    e.preventDefault();
    if (!canSend || turn === null) return;
    setPending(true);
    api.sendInput({ type: "answer", turn: turn.id, text: clean });
  };

  let status: string;
  if (turn === null) status = v.nextUp ? (v.last ? t.controller.nextUp : t.controller.youStart) : t.controller.pause;
  else if (mine) status = turn.passedBy === null ? t.controller.yourTurn : t.controller.passedToYou(turn.passedBy);
  else status = v.nextUp ? t.controller.nextUp : t.controller.othersTurn(turn.name);
  const fb = v.feedback ? feedbackText(v.feedback) : null;
  const secs = turn ? secondsLeft(turn.endsAt, now) : null;
  const passing = mine && menu === "pass" && v.targets.length > 0;

  return (
    <>
      <Category v={v} />
      <div class={`eb-status ${mine ? "is-mine" : v.nextUp ? "is-next" : ""}`} role="status" data-testid="eb-status">
        <span>{status}</span>
        {secs !== null && <b class={secs <= 5 ? "is-hurry" : ""}>{secs}</b>}
      </div>
      <div class="eb-time" aria-hidden="true">
        {turn && <Drain key={`${turn.id}-${turn.endsAt}`} remaining={Math.max(0, turn.endsAt - now)} durationMs={turn.durationMs} />}
      </div>
      {/* Bei der Joker-Auswahl macht das Eingabefeld Platz; der getippte Text bleibt erhalten. */}
      {!passing && (
        <>
          <form class="eb-form" onSubmit={submit} data-testid="eb-form">
            <input
              ref={input}
              class="eb-input"
              type="text"
              value={text}
              maxLength={ANSWER_MAX}
              aria-label={t.controller.inputLabel}
              placeholder={mine ? t.controller.placeholder : t.controller.placeholderWait}
              autocomplete="off"
              autocorrect="off"
              autocapitalize="sentences"
              spellcheck={false}
              enterkeyhint="send"
              data-testid="eb-input"
              onInput={(e) => setText(e.currentTarget.value)}
            />
            {/* pointerdown abfangen: Der Fokus bleibt im Feld, die Tastatur bleibt offen. */}
            <button type="submit" class="eb-send" disabled={!canSend} data-testid="eb-send" onPointerDown={(e) => e.preventDefault()}>
              {t.controller.send}
            </button>
          </form>
          <p key={`f${seq}`} class={`eb-fb ${fb ? `is-${fb.tone}` : ""}`} role="status" data-testid="eb-feedback" data-kind={kind ?? ""}>
            {fb?.text}
          </p>
        </>
      )}
      {mine && turn && !passing && (
        <div class="eb-actions">
          {v.targets.length > 0 && menu === "none" && (
            <button type="button" class="eb-btn is-joker" data-testid="eb-joker" onClick={() => setMenu("pass")}>
              {t.controller.joker}
            </button>
          )}
          {menu === "none" ? (
            <button type="button" class="eb-btn" data-testid="eb-giveup" onClick={() => setMenu("giveup")}>
              {t.controller.giveUp}
            </button>
          ) : (
            <>
              <button
                type="button"
                class="eb-btn is-danger"
                data-testid="eb-giveup-confirm"
                onClick={() => {
                  setMenu("none");
                  api.sendInput({ type: "giveup", turn: turn.id });
                }}
              >
                {t.controller.giveUpConfirm}
              </button>
              <button type="button" class="eb-btn" onClick={() => setMenu("none")}>
                {t.controller.cancel}
              </button>
            </>
          )}
        </div>
      )}
      {turn && passing && (
        <div class="eb-pass" data-testid="eb-pass">
          <div class="eb-pass__head">
            <span>{t.controller.passTitle}</span>
            <button type="button" class="eb-btn" onClick={() => setMenu("none")}>
              {t.controller.cancel}
            </button>
          </div>
          <div class="eb-targets">
            {v.targets.map((p) => (
              <button
                key={p.id}
                type="button"
                class="eb-target"
                style={{ "--c": playerColor(p.color) }}
                data-testid={`eb-target-${p.id}`}
                onClick={() => {
                  setMenu("none");
                  api.vibrate(40);
                  api.sendInput({ type: "pass", turn: turn.id, to: p.id });
                }}
              >
                <span aria-hidden="true">{avatarEmoji(p.avatar)}</span>
                <span class="eb-target__name">{p.name}</span>
                <small role="img" aria-label={t.lives(p.lives)}>
                  {"♥".repeat(p.lives)}
                </small>
              </button>
            ))}
          </div>
        </div>
      )}
      {!passing && (
        <div class="eb-foot">
          <span class="eb-lives" role="img" aria-label={t.lives(v.lives)} data-testid="eb-lives" data-lives={v.lives}>
            {Array.from({ length: v.maxLives }, (_, i) => (
              <span key={i} class={i < v.lives ? "" : "is-lost"}>
                ♥
              </span>
            ))}
          </span>
          <Last v={v} />
        </div>
      )}
    </>
  );
}

function Out({ v, place }: { v: V<"play">; place: number }) {
  return (
    <>
      <Category v={v} />
      <div class="eb-result" role="status" data-testid="eb-out">
        <strong>{t.controller.outTitle}</strong>
        <span>{t.controller.outText(place)}</span>
        <span>{v.turn ? t.controller.othersTurn(v.turn.name) : t.controller.pause}</span>
        <Last v={v} />
      </div>
    </>
  );
}

function storage(): Storage | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

export default preactControllerView<EbPlayerView, EbInput>(EinerBleibtController);
