// Controller-View „Ausdruckssache“ (Hochformat).
// Darsteller: Schwierigkeit wählen, Begriff sehen, „Erraten!“/„Weiter“ tippen, beim Zeichnen die Zeichenfläche.
// Aufpasser (Gegner beim Erklären): sieht Begriff und verbotene Wörter, meldet Verstöße. Alle anderen raten laut.
// Merkt sich gespielte Begriffe (seen.ts).
import { preactControllerView, type ControllerComponentProps } from "@couchplay/game-sdk/preact";
import type { ComponentChildren } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";
import { LEVELS } from "../constants.js";
import { KIND_ICONS, KIND_LABELS, LEVEL_LABELS, STATUS_ICONS, t, TEAM_NAMES } from "../i18n/de.js";
import { loadSeen, packSeen, rememberSeen } from "../seen.js";
import type { AsInput, AsPlayerView, Kind, Person } from "../shared.js";
import { avatarEmoji, ensureStyles, playerColor, secondsLeft, teamColor, useServerNow } from "../ui/common.js";
import { defaultPrefs, DrawPad, type PadPrefs } from "./drawpad.js";
import { CONTROLLER_CSS } from "./styles.js";

type Props = ControllerComponentProps<AsPlayerView, AsInput>;
type Api = Props["api"];
type V<P extends AsPlayerView["phase"]> = Extract<AsPlayerView, { phase: P }>;
type VR<P extends AsPlayerView["phase"], R extends string> = Extract<AsPlayerView, { phase: P; role: R }>;

function AusdruckssacheController({ view, api }: Props) {
  ensureStyles("as-ctl-css", CONTROLLER_CSS);
  const now = useServerNow(api.serverNow, view !== null && "endsAt" in view);
  const prefs = useRef<PadPrefs>(defaultPrefs());

  // Gedächtnis: einmal je Spiel melden, nach jedem Auftritt die gespielten Begriffe merken.
  const reported = useRef(false);
  const hasView = view !== null;
  useEffect(() => {
    if (!hasView || reported.current) return;
    reported.current = true;
    api.sendInput({ type: "seen", ids: packSeen(loadSeen(storage())) });
  }, [hasView]);
  const played = view?.phase === "summary" ? view.wordIds.join(" ") : "";
  useEffect(() => {
    if (played) rememberSeen(storage(), played.split(" "));
  }, [played]);

  // Kurz vibrieren, wenn man auf die Bühne muss.
  const myTurn = view?.phase === "choose" && view.role === "perform" ? view.turn : null;
  useEffect(() => {
    if (myTurn !== null) api.vibrate([80, 60, 80]);
  }, [myTurn]);

  if (!view) {
    return (
      <div class="as-ctl">
        <p class="as-msg">{t.controller.loading}</p>
      </div>
    );
  }
  return (
    <div class={`as-ctl as-ctl--${view.phase} ${view.phase === "play" && view.role === "perform" && view.kind === "draw" ? "is-drawing" : ""}`} data-testid="as-controller" data-phase={view.phase} data-role={"role" in view ? view.role : ""}>
      <header class="as-top">
        <span>{view.phase === "intro" || view.phase === "final" ? t.title : t.turnShort(view.turn, view.total)}</span>
        {view.team !== null && (
          <b class="as-teamtag" style={{ "--c": teamColor(view.team) }}>
            {TEAM_NAMES[view.team]}
          </b>
        )}
        <span data-testid="as-myscore">{t.points(view.score)}</span>
      </header>
      <Body v={view} api={api} now={now} prefs={prefs.current} />
    </div>
  );
}

function Body({ v, api, now, prefs }: { v: AsPlayerView; api: Api; now: number; prefs: PadPrefs }) {
  switch (v.phase) {
    case "intro":
      return <Intro v={v} />;
    case "choose":
      if (v.role === "perform") return <ChooseLevel key={v.turn} v={v} api={api} now={now} />;
      return <Waiting kind={v.kind} who={v.performer} text={t.controller.chooseWait(v.performer.name)} />;
    case "ready": {
      const text = {
        perform: t.controller.readyPerform,
        watchdog: t.controller.readyWatchdog,
        guess: t.controller.readyGuess(v.performer.name),
        watch: t.controller.readyWatch(v.performer.name),
      }[v.role];
      return (
        <Waiting kind={v.kind} who={v.performer} text={text}>
          {v.role === "perform" && <p class="as-how">{t.controller.kindHow[v.kind]}</p>}
          <span class="as-countdown">{secondsLeft(v.endsAt, now)}</span>
        </Waiting>
      );
    }
    case "play":
      if (v.role === "perform") return <Perform key={v.turn} v={v} api={api} now={now} prefs={prefs} />;
      if (v.role === "watchdog") return <Watchdog key={v.turn} v={v} api={api} now={now} />;
      return (
        <>
          <TimeBar endsAt={v.endsAt} durationMs={v.durationMs} now={now} />
          <Waiting kind={v.kind} who={v.performer} text={v.role === "guess" ? t.controller.guessLead[v.kind] : t.controller.watchLead}>
            <p class="as-how">{t.controller.onStage(v.performer.name)}</p>
            <p class="as-tally">{t.controller.solvedSoFar(v.solved, v.gained)}</p>
          </Waiting>
        </>
      );
    case "summary":
      return <Summary v={v} />;
    case "final":
      return (
        <div class="as-mid" data-testid="as-end">
          <strong class="as-huge">{t.controller.finalTitle}</strong>
          <span class="as-how">{t.controller.standing(v.rank, v.sideCount)}</span>
          <span class="as-gain">{t.points(v.score)}</span>
        </div>
      );
  }
}

function Intro({ v }: { v: V<"intro"> }) {
  if (v.team === null) return <p class="as-msg">{t.controller.introSolo}</p>;
  return (
    <div class="as-mid" data-testid="as-myteam">
      <span class="as-how">{t.controller.yourTeam}</span>
      <strong class="as-huge" style={{ color: teamColor(v.team) }}>
        {TEAM_NAMES[v.team]}
      </strong>
      {v.mates.length > 0 && <span class="as-how">{t.controller.mates(v.mates.map((m) => m.name).join(", "))}</span>}
    </div>
  );
}

function KindTag({ kind }: { kind: Kind }) {
  return (
    <span class="as-kindtag">
      <span aria-hidden="true">{KIND_ICONS[kind]}</span> {KIND_LABELS[kind]}
    </span>
  );
}

function Waiting({ kind, who, text, children }: { kind: Kind; who: Person; text: string; children?: ComponentChildren }) {
  return (
    <div class="as-mid">
      <KindTag kind={kind} />
      <span class="as-face" style={{ "--c": playerColor(who.color) }} aria-hidden="true">
        {avatarEmoji(who.avatar)}
      </span>
      <p class="as-lead">{text}</p>
      {children}
    </div>
  );
}

function TimeBar({ endsAt, durationMs, now }: { endsAt: number; durationMs: number; now: number }) {
  return (
    <div class="as-time" aria-hidden="true">
      <Drain key={endsAt} remaining={Math.max(0, endsAt - now)} durationMs={durationMs} />
    </div>
  );
}

/** Ablaufbalken: Startwerte einmal je Frist festhalten, sonst liefe der Balken schneller als die Uhr. */
function Drain({ remaining, durationMs }: { remaining: number; durationMs: number }) {
  const [start] = useState(() => ({ remaining, share: Math.min(1, remaining / durationMs) }));
  return <span style={{ transform: `scaleX(${start.share})`, animation: `as-drain ${start.remaining}ms linear forwards` }} />;
}

function ChooseLevel({ v, api, now }: { v: VR<"choose", "perform">; api: Api; now: number }) {
  const [picked, setPicked] = useState<number | null>(null);
  return (
    <>
      <TimeBar endsAt={v.endsAt} durationMs={v.durationMs} now={now} />
      <div class="as-onstage">
        <strong>{t.controller.youAreOn}</strong>
        <KindTag kind={v.kind} />
      </div>
      <p class="as-how">{t.controller.kindHow[v.kind]}</p>
      <p class="as-lead">{t.controller.chooseLead}</p>
      <div class="as-levels">
        {LEVELS.map((l) => (
          <button
            key={l}
            type="button"
            class={`as-level as-level--${l} ${picked === l ? "is-on" : ""}`}
            data-testid={`as-level-${l}`}
            disabled={picked !== null}
            onClick={() => {
              setPicked(l);
              api.sendInput({ type: "level", level: l });
            }}
          >
            <strong>{LEVEL_LABELS[l]}</strong>
            <span>{t.controller.levelPoints(l * v.factor)}</span>
          </button>
        ))}
      </div>
    </>
  );
}

/** Schriftgröße nach dem längsten Einzelwort und der Gesamtlänge. */
const wordSize = (word: string): string => {
  const longest = Math.max(...word.split(/[\s-]+/).map((w) => w.length));
  return longest > 15 ? "is-tiny" : longest > 11 || word.length > 22 ? "is-long" : "";
};

/** Karte mit dem laufenden Begriff (und den verbotenen Wörtern beim Erklären). */
function TermCard({ term }: { term: VR<"play", "perform">["term"] }) {
  return (
    <div class="as-card" key={term.n}>
      <strong class={wordSize(term.word)} data-testid="as-word" data-n={term.n}>
        {term.word}
      </strong>
      {term.forbidden.length > 0 && (
        <div class="as-forbidden" data-testid="as-forbidden">
          <small>🚫 {t.controller.forbidden}</small>
          <ul>
            {term.forbidden.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function Perform({ v, api, now, prefs }: { v: VR<"play", "perform">; api: Api; now: number; prefs: PadPrefs }) {
  const { n } = v.term;
  const locked = now >= v.endsAt;
  // Je Begriff nur eine Meldung (Doppeltipp); mit dem nächsten Begriff geht es wieder.
  const [sentFor, setSentFor] = useState<number | null>(null);
  const [askFor, setAskFor] = useState<number | null>(null);
  const busy = locked || sentFor === n;
  const drawing = v.kind === "draw";

  useEffect(() => {
    if (v.violations > 0) api.vibrate([200]);
  }, [v.violations]);

  const correct = (by?: string): void => {
    if (busy) return;
    setSentFor(n);
    setAskFor(null);
    api.sendInput(by ? { type: "correct", n, by } : { type: "correct", n });
  };
  const skip = (): void => {
    if (busy || v.skipsLeft === 0) return;
    setSentFor(n);
    api.sendInput({ type: "skip", n });
  };

  return (
    <div class={`as-perform ${drawing ? "is-drawing" : ""}`}>
      <TimeBar endsAt={v.endsAt} durationMs={v.durationMs} now={now} />
      <div class="as-status">
        <span>{t.controller.seconds(secondsLeft(v.endsAt, now))}</span>
        <span>{t.controller.solvedSoFar(v.solved, v.gained)}</span>
      </div>
      <TermCard key={n} term={v.term} />
      {drawing ? (
        <DrawPad key={`pad${n}`} v={v} api={api} locked={locked} prefs={prefs} />
      ) : (
        <div class="as-space">
          {locked ? (
            <p class="as-lead">{t.controller.timeUp}</p>
          ) : (
            v.violations > 0 && (
              <p key={v.violations} class="as-flash" role="status" data-testid="as-flash">
                {t.controller.violation}
              </p>
            )
          )}
        </div>
      )}
      <div class="as-actions">
        <button type="button" class="as-btn as-btn--skip" data-testid="as-skip" disabled={busy || v.skipsLeft === 0} onClick={skip}>
          <b>{t.controller.skip}</b>
          <small>{t.controller.skipsLeft(v.skipsLeft)}</small>
        </button>
        <button type="button" class="as-btn as-btn--ok" data-testid="as-correct" disabled={busy} onClick={() => (v.guessers ? setAskFor(n) : correct())}>
          <b>{t.controller.correct}</b>
        </button>
      </div>
      {askFor === n && v.guessers && !busy && (
        <div class="as-ask" role="dialog" aria-label={t.controller.whoGuessed} data-testid="as-ask">
          <p class="as-lead">{t.controller.whoGuessed}</p>
          <div class="as-ask__list">
            {v.guessers.map((p) => (
              <button key={p.id} type="button" class="as-person" style={{ "--c": playerColor(p.color) }} data-testid={`as-by-${p.id}`} onClick={() => correct(p.id)}>
                <span aria-hidden="true">{avatarEmoji(p.avatar)}</span>
                <b>{p.name}</b>
              </button>
            ))}
          </div>
          <button type="button" class="as-btn as-btn--skip" data-testid="as-ask-cancel" onClick={() => setAskFor(null)}>
            <b>{t.controller.cancel}</b>
          </button>
        </div>
      )}
    </div>
  );
}

function Watchdog({ v, api, now }: { v: VR<"play", "watchdog">; api: Api; now: number }) {
  const [sentFor, setSentFor] = useState<number | null>(null);
  const report = (n: number): void => {
    setSentFor(n);
    api.sendInput({ type: "report", n });
  };
  const last = v.last && now < v.last.until && sentFor !== v.last.n ? v.last : null;
  return (
    <div class="as-perform">
      <TimeBar endsAt={v.endsAt} durationMs={v.durationMs} now={now} />
      <p class="as-lead">👀 {t.controller.watchdogLead(v.performer.name)}</p>
      <TermCard key={v.term.n} term={v.term} />
      <div class="as-space">
        {last && (
          <button type="button" class="as-link" data-testid="as-report-last" onClick={() => report(last.n)}>
            {t.controller.reportLast(last.word)}
          </button>
        )}
      </div>
      <button type="button" class="as-btn as-btn--report" data-testid="as-report" disabled={now >= v.endsAt || sentFor === v.term.n} onClick={() => report(v.term.n)}>
        <b>🚫 {t.controller.report}</b>
      </button>
    </div>
  );
}

function Summary({ v }: { v: V<"summary"> }) {
  return (
    <div class="as-sum" data-testid="as-summary">
      <p class="as-lead">{v.entries.some((e) => e.status === "ok") ? t.controller.summary : t.controller.noneSolved}</p>
      {v.ownGained > 0 && (
        <p class="as-gainline">
          {v.team === null ? t.controller.youGained : t.controller.teamGained} <b class="as-gain">{t.gain(v.ownGained)}</b>
        </p>
      )}
      <ul>
        {v.entries.map((e) => (
          <li key={e.n} class={`is-${e.status}`}>
            <span aria-hidden="true">{STATUS_ICONS[e.status]}</span>
            <b>{e.word}</b>
            {e.by && <small>{e.by.name}</small>}
          </li>
        ))}
      </ul>
      <p class="as-how">{t.controller.standing(v.rank, v.sideCount)}</p>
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

export default preactControllerView<AsPlayerView, AsInput>(AusdruckssacheController);
