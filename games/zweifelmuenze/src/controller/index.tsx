// Controller-View „Zweifelmünze“ (Hochformat).
// Antworten: Textfeld oder „Weiß ich nicht“. Zweifeln: zwei große Knöpfe. Die verdeckte Person wählt stattdessen,
// was sie behauptet. Merkt sich gestellte Fragen (seen.ts), damit sie nicht so bald wiederkommen.
import { preactControllerView, type ControllerComponentProps } from "@couchplay/game-sdk/preact";
import { useEffect, useRef, useState } from "preact/hooks";
import { ANSWER_MAX, CLAIMS, type Claim } from "../constants.js";
import { AWARDS, CLAIM_LABELS, t } from "../i18n/de.js";
import { cleanAnswer, isCheckable } from "../normalize.js";
import { loadSeen, packSeen, rememberSeen } from "../seen.js";
import type { ZmAnswer, ZmInput, ZmPlayerView } from "../shared.js";
import { avatarEmoji, ensureStyles, playerColor, useServerNow } from "../ui/common.js";
import { CONTROLLER_CSS } from "./styles.js";

type Props = ControllerComponentProps<ZmPlayerView, ZmInput>;
type V<P extends ZmPlayerView["phase"]> = Extract<ZmPlayerView, { phase: P }>;

function ZweifelController({ view, api, error }: Props) {
  ensureStyles("zm-ctl-css", CONTROLLER_CSS);

  // Gedächtnis: einmal je Spiel melden, jede gestellte Frage merken.
  const reported = useRef(false);
  const hasView = view !== null;
  useEffect(() => {
    if (!hasView || reported.current) return;
    reported.current = true;
    api.sendInput({ type: "seen", ids: packSeen(loadSeen(storage())) });
  }, [hasView]);
  const questionId = view?.phase === "answer" ? view.questionId : null;
  useEffect(() => {
    if (questionId) rememberSeen(storage(), questionId);
  }, [questionId]);

  // Einmal vibrieren, wenn man selbst dran ist (verdeckt oder auswählen) und beim Ergebnis.
  const role = view?.phase === "doubt" ? view.role.kind : view?.phase === "pick" && view.options ? "chooser" : null;
  const delta = view?.phase === "result" ? view.result.delta : null;
  useEffect(() => {
    if (role === "target" || role === "chooser") api.vibrate([80, 60, 80]);
    else if (delta !== null) api.vibrate(delta > 0 ? [60, 40, 60] : 120);
  }, [role, delta, view?.round]);

  if (!view) {
    return (
      <div class="zm-ctl">
        <p class="zm-msg">{t.controller.loading}</p>
      </div>
    );
  }
  const failed = error !== null;
  let body;
  switch (view.phase) {
    case "intro":
      body = <p class="zm-msg">{t.controller.intro}</p>;
      break;
    case "answer":
      body = <Answer key={view.round} v={view} api={api} failed={failed} />;
      break;
    case "pick":
      body = view.options ? <Pick v={view} api={api} failed={failed} /> : <p class="zm-msg">{t.controller.pickWait(view.chooserName)}</p>;
      break;
    case "draw":
    case "flip":
      body = <p class="zm-msg zm-msg--big">{t.controller.watch}</p>;
      break;
    case "doubt":
      body = view.role.kind === "target" ? <Bluff v={view} claim={view.role.claim} api={api} /> : <Doubt v={view} role={view.role} api={api} failed={failed} />;
      break;
    case "result":
      body = <Result v={view} />;
      break;
    case "final":
      body = (
        <div class="zm-result">
          <strong>{t.controller.finalTitle}</strong>
          <span>{t.controller.standings(view.rank, view.playerCount)}</span>
          <span class="zm-gain">{t.coins(view.coins)}</span>
          {view.awards.map((a) => (
            <span key={a} class="zm-award">
              {AWARDS[a].icon} {AWARDS[a].title}
            </span>
          ))}
        </div>
      );
      break;
  }
  return (
    <div class="zm-ctl" data-testid="zm-controller" data-phase={view.phase}>
      <header class="zm-top">
        <span>{view.phase === "intro" ? t.title : t.round(view.round, view.total)}</span>
        <span data-testid="zm-coins">{t.coinShort(view.coins)}</span>
      </header>
      {body}
    </div>
  );
}

/** Ablaufbalken: Startwerte einmal je Frist festhalten, sonst liefe er schneller als die Uhr. */
function TimeBar({ endsAt, durationMs, api }: { endsAt: number; durationMs: number; api: Props["api"] }) {
  return (
    <div class="zm-time" aria-hidden="true">
      <Drain key={endsAt} remaining={Math.max(0, endsAt - api.serverNow())} durationMs={durationMs} />
    </div>
  );
}
function Drain({ remaining, durationMs }: { remaining: number; durationMs: number }) {
  const [start] = useState({ remaining, share: Math.min(1, remaining / durationMs) });
  return <span style={{ transform: `scaleX(${start.share})`, animation: `zm-drain ${start.remaining}ms linear forwards` }} />;
}

const answerText = (a: ZmAnswer): string => (a.kind === "text" ? a.text : a.kind === "pass" ? t.pass : t.none);

function Answer({ v, api, failed }: { v: V<"answer">; api: Props["api"]; failed: boolean }) {
  const [text, setText] = useState("");
  const [pending, setPending] = useState<ZmAnswer | null>(null);
  useEffect(() => {
    if (failed) setPending(null);
  }, [failed]);
  const locked = v.answer.kind !== "none" ? v.answer : pending;
  const clean = cleanAnswer(text);
  const valid = isCheckable(clean);
  const now = useServerNow(api.serverNow, locked === null);

  const send = (answer: string | null): void => {
    if (locked !== null) return;
    setPending(answer === null ? { kind: "pass" } : { kind: "text", text: answer });
    api.vibrate(30);
    api.sendInput({ type: "answer", text: answer });
  };
  // Kurz vor Schluss das schon Getippte automatisch abschicken, damit es nicht verloren geht.
  const closing = now >= v.endsAt - 900;
  useEffect(() => {
    if (closing && valid) send(clean);
  }, [closing]);

  return (
    <>
      <TimeBar endsAt={v.endsAt} durationMs={v.durationMs} api={api} />
      {v.refill && <p class="zm-note">{t.controller.refill}</p>}
      <h2 class="zm-q">{v.text}</h2>
      {locked !== null ? (
        <div class="zm-locked" role="status" data-testid="zm-locked">
          <span>{t.controller.yourAnswer}</span>
          <strong>{answerText(locked)}</strong>
          <small>{t.controller.waiting}</small>
        </div>
      ) : (
        <form
          class="zm-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (valid) send(clean);
          }}
        >
          <label for="zm-answer">{t.controller.answerLabel}</label>
          <input
            id="zm-answer"
            class="zm-input"
            type="text"
            value={text}
            maxLength={ANSWER_MAX}
            placeholder={t.controller.placeholder}
            autocomplete="off"
            autocorrect="off"
            spellcheck={false}
            enterkeyhint="send"
            data-testid="zm-input"
            onInput={(e) => setText(e.currentTarget.value)}
          />
          <button type="submit" class="zm-btn zm-btn--gold" disabled={!valid} data-testid="zm-submit">
            {t.controller.submit}
          </button>
          <button type="button" class="zm-btn" data-testid="zm-pass" onClick={() => send(null)}>
            {t.controller.pass}
          </button>
          <p class="zm-small">{t.controller.passHint}</p>
        </form>
      )}
    </>
  );
}

function Pick({ v, api, failed }: { v: V<"pick">; api: Props["api"]; failed: boolean }) {
  const [sent, setSent] = useState(false);
  useEffect(() => {
    if (failed) setSent(false);
  }, [failed]);
  const pick = (playerId: string | null): void => {
    setSent(true);
    api.vibrate(30);
    api.sendInput({ type: "pick", playerId });
  };
  return (
    <>
      <TimeBar endsAt={v.endsAt} durationMs={v.durationMs} api={api} />
      <h2 class="zm-q">{t.controller.pickTitle}</h2>
      <div class="zm-picks">
        {v.options!.map((o) => (
          <button key={o.id} type="button" class="zm-pick" style={{ "--c": playerColor(o.color) }} disabled={sent} data-testid={`zm-pick-${o.id}`} data-player-name={o.name} onClick={() => pick(o.id)}>
            <span aria-hidden="true">{avatarEmoji(o.avatar)}</span>
            <b>{o.name}</b>
          </button>
        ))}
      </div>
      <button type="button" class="zm-btn zm-btn--gold" disabled={sent} data-testid="zm-pick-random" onClick={() => pick(null)}>
        {t.controller.pickRandom}
      </button>
    </>
  );
}

function Bluff({ v, claim, api }: { v: V<"doubt">; claim: Claim | null; api: Props["api"] }) {
  return (
    <>
      <TimeBar endsAt={v.endsAt} durationMs={v.durationMs} api={api} />
      <div class="zm-locked zm-locked--target" data-testid="zm-bluff">
        <span>{t.controller.targetTitle}</span>
        <strong>{answerText(v.answer)}</strong>
      </div>
      <p class="zm-lead">{t.controller.targetHint}</p>
      <div class="zm-claims" role="group">
        {CLAIMS.map((c) => (
          <button
            key={c}
            type="button"
            class={`zm-btn ${claim === c ? "is-on" : ""}`}
            aria-pressed={claim === c}
            data-testid={`zm-claim-${c}`}
            onClick={() => {
              api.vibrate(30);
              api.sendInput({ type: "claim", claim: c });
            }}
          >
            {CLAIM_LABELS[c].icon} {CLAIM_LABELS[c].text}
          </button>
        ))}
      </div>
    </>
  );
}

function Doubt({ v, role, api, failed }: { v: V<"doubt">; role: Extract<V<"doubt">["role"], { kind: "doubter" }>; api: Props["api"]; failed: boolean }) {
  const [pending, setPending] = useState<boolean | null>(null);
  useEffect(() => {
    if (failed) setPending(null);
  }, [failed]);
  const choice = role.doubt ?? pending;
  const decide = (doubt: boolean): void => {
    setPending(doubt);
    api.vibrate(30);
    api.sendInput({ type: "decide", doubt });
  };
  return (
    <>
      <TimeBar endsAt={v.endsAt} durationMs={v.durationMs} api={api} />
      <p class="zm-small">{v.text}</p>
      <h2 class="zm-q">{t.controller.doubtTitle(role.targetName)}</h2>
      <p class="zm-says">
        {role.claim ? (
          <>
            {t.controller.says(role.targetName)}{" "}
            <b>
              {CLAIM_LABELS[role.claim].icon} „{CLAIM_LABELS[role.claim].text}“
            </b>
          </>
        ) : (
          t.controller.saysNothing(role.targetName)
        )}
      </p>
      {choice === null ? (
        <div class="zm-decide">
          <button type="button" class="zm-big zm-big--doubt" data-testid="zm-doubt" onClick={() => decide(true)}>
            <span class="zm-coin" aria-hidden="true">
              ?
            </span>
            <b>{t.controller.doubt}</b>
            <small>{t.controller.doubtSub}</small>
          </button>
          <button type="button" class="zm-big" data-testid="zm-believe" onClick={() => decide(false)}>
            <b>{t.controller.believe}</b>
            <small>{t.controller.believeSub}</small>
          </button>
        </div>
      ) : (
        <div class="zm-locked" role="status" data-testid="zm-decided">
          <strong>{choice ? t.controller.didDoubt : t.controller.didBelieve}</strong>
          <small>{t.controller.waiting}</small>
        </div>
      )}
    </>
  );
}

function Result({ v }: { v: V<"result"> }) {
  const r = v.result;
  const c = t.controller;
  let line: string | null = null;
  if (r.self) line = r.correct ? c.selfRight(r.self.doubters) : c.selfWrong(r.self.believers);
  else if (r.targetName !== null && r.decision === "doubt") line = r.targetCorrect ? c.doubtLost(r.targetName) : c.doubtWon(r.targetName);
  else if (r.targetName !== null && r.decision === "believe") line = r.targetCorrect ? c.believeWon(r.targetName) : c.believeLost(r.targetName);
  return (
    <div class={`zm-result ${r.correct ? "is-good" : "is-bad"}`} role="status" data-testid="zm-result" data-correct={r.correct}>
      <strong>{r.correct ? c.right : r.answer.kind === "text" ? c.wrong : c.noAnswer}</strong>
      <span>
        {c.solution}: <b>{r.solution}</b>
      </span>
      {line && <span class="zm-line">{line}</span>}
      <span class={`zm-gain ${r.delta < 0 ? "is-minus" : ""}`} data-testid="zm-delta">
        {t.delta(r.delta)} 🪙
      </span>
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

export default preactControllerView<ZmPlayerView, ZmInput>(ZweifelController);
