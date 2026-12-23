// Controller-View „Das letzte Prozent“ (Hochformat).
// Rätsel samt Bild stehen auch am Handy, darunter Antwortknöpfe oder Textfeld und der Joker.
// Merkt sich gestellte Rätsel (seen.ts), damit sie nicht so bald wiederkommen.
import { preactControllerView, type ControllerComponentProps } from "@couchplay/game-sdk/preact";
import { useEffect, useRef, useState } from "preact/hooks";
import { ANSWER_MAX } from "../constants.js";
import { AWARDS, t } from "../i18n/de.js";
import { loadSeen, packSeen, rememberSeen } from "../seen.js";
import type { LpAnswer, LpInput, LpPlayerView } from "../shared.js";
import { ensureStyles, useServerNow } from "../ui/common.js";
import { VisualView } from "../ui/visual.js";
import { CONTROLLER_CSS } from "./styles.js";

type Props = ControllerComponentProps<LpPlayerView, LpInput>;
type V<P extends LpPlayerView["phase"]> = Extract<LpPlayerView, { phase: P }>;

function ProzentController({ view, api, error }: Props) {
  ensureStyles("lp-ctl-css", CONTROLLER_CSS);

  // Gedächtnis: einmal je Spiel melden, jedes gestellte Rätsel merken.
  const reported = useRef(false);
  const hasView = view !== null;
  useEffect(() => {
    if (!hasView || reported.current) return;
    reported.current = true;
    api.sendInput({ type: "seen", ids: packSeen(loadSeen(storage())) });
  }, [hasView]);
  const questionId = view?.phase === "question" ? view.prompt.id : null;
  useEffect(() => {
    if (questionId) rememberSeen(storage(), questionId);
  }, [questionId]);

  // Einmal vibrieren bei der Auflösung: kurz-kurz für richtig, lang für ein verlorenes Leben.
  const own = view?.phase === "reveal" ? view.own : null;
  const buzz = own === null ? null : own.correct ? "good" : own.lostLife ? "bad" : "none";
  useEffect(() => {
    if (buzz === "good") api.vibrate([60, 40, 60]);
    else if (buzz === "bad") api.vibrate(250);
  }, [buzz, view?.step]);

  if (!view) {
    return (
      <div class="lp-ctl">
        <p class="lp-msg">{t.controller.loading}</p>
      </div>
    );
  }
  let body;
  switch (view.phase) {
    case "intro":
      body = <p class="lp-msg">{t.controller.intro}</p>;
      break;
    case "step":
      body = (
        <div class="lp-msg lp-msg--step">
          <span>{t.controller.step}</span>
          <strong>{t.percent(view.level)}</strong>
          {view.lives === 0 && <small>{t.controller.ghost}</small>}
        </div>
      );
      break;
    case "question":
      body = <Question key={view.prompt.id} v={view} api={api} failed={error !== null} />;
      break;
    case "reveal":
      body = <Reveal v={view} />;
      break;
    case "final":
      body = (
        <div class="lp-result">
          <strong>{view.champion ? t.controller.champion : t.controller.finalTitle}</strong>
          <span>{t.controller.standings(view.rank, view.playerCount)}</span>
          <span class="lp-gain">{t.points(view.score)}</span>
          {view.awards.map((a) => (
            <span key={a} class="lp-award">
              {AWARDS[a].icon} {AWARDS[a].title}
            </span>
          ))}
        </div>
      );
      break;
  }
  return (
    <div class="lp-ctl" data-testid="lp-controller" data-phase={view.phase}>
      <header class="lp-top">
        <span>{view.phase === "question" ? t.percent(view.prompt.level) : t.title}</span>
        <span class="lp-lives" role="img" aria-label={t.lives(view.lives)} data-testid="lp-lives" data-lives={view.lives}>
          {view.lives === 0 ? "👻" : Array.from({ length: view.maxLives }, (_, i) => <i key={i} class={i < view.lives ? "is-on" : ""} />)}
        </span>
        <span data-testid="lp-score">{t.points(view.score)}</span>
      </header>
      {body}
    </div>
  );
}

/** Ablaufbalken: Startwerte einmal je Frist festhalten, sonst liefe er schneller als die Uhr. */
function TimeBar({ endsAt, durationMs, api }: { endsAt: number; durationMs: number; api: Props["api"] }) {
  return (
    <div class="lp-time" aria-hidden="true">
      <Drain key={endsAt} remaining={Math.max(0, endsAt - api.serverNow())} durationMs={durationMs} />
    </div>
  );
}
function Drain({ remaining, durationMs }: { remaining: number; durationMs: number }) {
  const [start] = useState({ remaining, share: Math.min(1, remaining / durationMs) });
  return <span style={{ transform: `scaleX(${start.share})`, animation: `lp-drain ${start.remaining}ms linear forwards` }} />;
}

function Question({ v, api, failed }: { v: V<"question">; api: Props["api"]; failed: boolean }) {
  const { prompt } = v;
  const [text, setText] = useState("");
  const [pending, setPending] = useState<LpAnswer | null>(null);
  useEffect(() => {
    if (failed) setPending(null);
  }, [failed]);
  const locked = v.answer ?? pending;
  const clean = text.trim();
  const now = useServerNow(api.serverNow, locked === null && prompt.options === null);

  const send = (input: LpInput, answer: LpAnswer): void => {
    if (locked !== null) return;
    setPending(answer);
    api.vibrate(30);
    api.sendInput(input);
  };
  const sendText = (): void => {
    if (clean !== "") send({ type: "text", text: clean }, { kind: "text", text: clean });
  };
  // Kurz vor Schluss das schon Getippte automatisch abschicken, damit es nicht verloren geht.
  const closing = prompt.options === null && now >= v.endsAt - 900;
  useEffect(() => {
    if (closing) sendText();
  }, [closing]);

  return (
    <>
      <TimeBar endsAt={v.endsAt} durationMs={v.durationMs} api={api} />
      <h2 class={`lp-q ${prompt.text.length > 150 ? "is-long" : ""}`}>{prompt.text}</h2>
      {prompt.visual && (
        <div class="lp-visual">
          <VisualView v={prompt.visual} />
        </div>
      )}
      {locked !== null ? (
        <div class="lp-locked" role="status" data-testid="lp-locked">
          {locked.kind === "joker" ? (
            <strong>🃏 {t.controller.jokerPlayed}</strong>
          ) : (
            <>
              <span>{t.controller.yourAnswer}</span>
              <strong>{locked.kind === "text" ? locked.text : t[locked.kind]}</strong>
            </>
          )}
          <small>{t.controller.waiting}</small>
        </div>
      ) : (
        <>
          {prompt.options ? (
            <div class={`lp-choices ${prompt.options.every((o) => o.length <= 12) ? "is-pairs" : ""}`}>
              {prompt.options.map((o, index) => (
                <button key={o} type="button" class="lp-btn" data-testid={`lp-choice-${index}`} onClick={() => send({ type: "choice", index }, { kind: "text", text: o })}>
                  {o}
                </button>
              ))}
            </div>
          ) : (
            <form
              class="lp-form"
              onSubmit={(e) => {
                e.preventDefault();
                sendText();
              }}
            >
              <input
                class="lp-input"
                type="text"
                inputMode={prompt.numeric ? "numeric" : "text"}
                value={text}
                maxLength={ANSWER_MAX}
                aria-label={t.controller.answerLabel}
                placeholder={prompt.numeric ? t.controller.placeholderNumber : t.controller.placeholder}
                autocomplete="off"
                autocorrect="off"
                spellcheck={false}
                enterkeyhint="send"
                data-testid="lp-input"
                onInput={(e) => setText(e.currentTarget.value)}
              />
              <button type="submit" class="lp-btn lp-btn--main" disabled={clean === ""} data-testid="lp-submit">
                {t.controller.submit}
              </button>
            </form>
          )}
          {v.canJoker && (
            <button type="button" class="lp-btn lp-btn--joker" data-testid="lp-joker" onClick={() => send({ type: "joker" }, { kind: "joker" })}>
              <b>{t.controller.joker}</b>
              <small>{t.controller.jokerHint}</small>
            </button>
          )}
        </>
      )}
    </>
  );
}

function Reveal({ v }: { v: V<"reveal"> }) {
  const c = t.controller;
  const o = v.own;
  const kind = o?.answer.kind ?? "absent";
  const title = o?.correct ? c.right : kind === "text" ? c.wrong : kind === "none" ? c.noAnswer : kind === "joker" ? c.jokerDone : c.absent;
  return (
    <div class={`lp-result ${o?.correct ? "is-good" : kind === "text" || kind === "none" ? "is-bad" : ""}`} role="status" data-testid="lp-result" data-correct={o?.correct ?? false}>
      <strong>{title}</strong>
      <span>
        {c.solution}: <b>{v.solution.answer}</b>
      </span>
      <span class="lp-why">{v.solution.explanation}</span>
      {o && o.delta > 0 && (
        <span class="lp-gain" data-testid="lp-delta">
          {t.delta(o.delta)}
        </span>
      )}
      {v.jackpot > 0 && <span class="lp-line">{c.jackpot(v.jackpot)}</span>}
      {o?.lostLife && <span class="lp-line is-bad">{c.lostLife(v.lives)}</span>}
      {kind === "joker" && <span class="lp-line">{c.safeJoker}</span>}
      {v.of > 1 && <span>{c.solved(v.solved, v.of)}</span>}
    </div>
  );
}

function storage(): Storage | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

export default preactControllerView<LpPlayerView, LpInput>(ProzentController);
