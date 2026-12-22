// TV-View „Kritzelpost“ (1920×1080, 1rem = 1/60 der Höhe laut tv-web).
// Arbeitsphasen: Aufgabe, Zeit und wer schon eingeworfen hat. Zustellung: Karten eines Briefs erscheinen
// nacheinander und bleiben bis zum Abstempeln hängen.
import { preactTvView, type TvComponentProps } from "@couchplay/game-sdk/preact";
import { useEffect, useRef } from "preact/hooks";
import { t } from "../i18n/de.js";
import type { Entry, KpPlayerInfo, KpTvState, Stroke } from "../shared.js";
import { fitCanvas, SheetRenderer } from "../ui/canvas.js";
import { avatarEmoji, ensureStyles, playerColor, secondsLeft, useServerNow } from "../ui/common.js";
import { TV_CSS } from "./styles.js";

type S<P extends KpTvState["phase"]> = Extract<KpTvState, { phase: P }>;
type Letter = S<"deliver"> | S<"vote"> | S<"stamps">;

function KritzelpostTv({ state, api }: TvComponentProps<KpTvState>) {
  ensureStyles("kp-tv-css", TV_CSS);
  const now = useServerNow(api.serverNow, state !== null && (state.phase === "intro" || state.phase === "work" || state.phase === "vote"));
  if (!state) return <div class="kp-tv" />;
  return (
    <div class={`kp-tv kp-tv--${state.phase}`} data-testid="kp-tv" data-phase={state.phase} data-task={state.phase === "work" ? state.task : undefined}>
      <Body s={state} now={now} />
    </div>
  );
}

function Body({ s, now }: { s: KpTvState; now: number }) {
  switch (s.phase) {
    case "intro":
      return <Intro s={s} now={now} />;
    case "work":
      return <Work s={s} now={now} />;
    case "deliver":
    case "vote":
    case "stamps":
      return <LetterScreen key={s.letter} s={s} now={now} />;
    case "final":
      return <Final s={s} />;
  }
}

function Intro({ s, now }: { s: S<"intro">; now: number }) {
  return (
    <div class="kp-center">
      <h1 class="kp-title">✉️ {t.title}</h1>
      <p class="kp-sub">{t.tv.introLead}</p>
      <ol class="kp-rules">
        {t.tv.introRules.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ol>
      <p class="kp-starts">
        {t.tv.startsIn} <b>{secondsLeft(s.endsAt, now)}</b>
      </p>
    </div>
  );
}

function Clock({ endsAt, durationMs, now }: { endsAt: number; durationMs: number; now: number }) {
  const secs = secondsLeft(endsAt, now);
  const share = Math.min(1, Math.max(0, endsAt - now) / durationMs);
  return (
    <div class={`kp-clock ${secs <= 10 ? "is-hurry" : ""}`}>
      <div class="kp-clock__bar">
        <span style={{ transform: `scaleX(${share})` }} />
      </div>
      <b>{secs}</b>
    </div>
  );
}

function Work({ s, now }: { s: S<"work">; now: number }) {
  return (
    <div class="kp-center">
      <p class="kp-station">{t.station(s.step, s.steps)}</p>
      <h1 class="kp-title" data-testid="kp-task">
        {t.tv.taskTitle(s.task)}
      </h1>
      <p class="kp-sub">{t.tv.taskHint(s.task)}</p>
      <Clock endsAt={s.endsAt} durationMs={s.durationMs} now={now} />
      <ul class="kp-desk" data-testid="kp-desk">
        {s.players.map((p) => (
          <li key={p.id} class={`${p.done ? "is-done" : ""} ${p.left ? "is-left" : ""}`} style={{ "--c": playerColor(p.color) }}>
            <span class="kp-avatar" aria-hidden="true">
              {avatarEmoji(p.avatar)}
            </span>
            <b>{p.name}</b>
            <i aria-hidden="true">{p.done ? "✉️" : "✍️"}</i>
          </li>
        ))}
      </ul>
    </div>
  );
}

function LetterScreen({ s, now }: { s: Letter; now: number }) {
  return (
    <div class="kp-letter">
      <header class="kp-head" style={{ "--c": playerColor(s.owner.color) }}>
        <span class="kp-avatar" aria-hidden="true">
          {avatarEmoji(s.owner.avatar)}
        </span>
        <h1>{t.tv.letterOf(s.owner.name)}</h1>
        <p>{t.tv.letterCount(s.letter, s.letters)}</p>
      </header>
      <ol class={`kp-cards kp-cards--${s.steps > 6 ? 4 : s.steps > 4 ? 3 : s.steps === 4 ? 2 : 3} ${s.steps === 3 ? "is-single" : ""}`} data-testid="kp-cards">
        {s.entries.map((e) => (
          <Card key={e.step} e={e} winner={s.phase === "stamps" && e.stamps > 0} />
        ))}
      </ol>
      <footer class="kp-foot">
        {s.phase === "vote" && (
          <>
            <p>{t.tv.vote}</p>
            <Clock endsAt={s.endsAt} durationMs={s.durationMs} now={now} />
          </>
        )}
        {s.phase === "stamps" && <p>{s.entries.some((e) => e.stamps > 0) ? t.tv.stampsTitle : t.tv.noStamps}</p>}
      </footer>
    </div>
  );
}

function Card({ e, winner }: { e: Entry; winner: boolean }) {
  return (
    <li class={`kp-card kp-card--${e.kind}`} style={{ "--c": playerColor(e.author.color) }} data-testid={`kp-card-${e.step}`}>
      <p class="kp-card__by">
        <b>{e.step + 1}</b>
        <span>{e.missing && e.kind === "text" ? t.tv.officeText(e.author.name) : e.author.name}</span>
      </p>
      {e.kind === "text" ? (
        <p class={`kp-card__text ${e.text.length > 45 ? "is-long" : ""}`}>{e.text}</p>
      ) : e.missing ? (
        <p class="kp-card__text is-empty">{t.tv.emptySheet}</p>
      ) : (
        <Picture strokes={e.strokes} label={t.tv.drawingLabel(e.author.name)} />
      )}
      {winner && (
        <strong class="kp-stamp" data-testid={`kp-stamp-${e.step}`}>
          {t.stamps(e.stamps)}
        </strong>
      )}
    </li>
  );
}

/** Fertige Zeichnung: einmal rendern (Flood-Fills sind am TV teuer), danach nur noch skalieren. */
function Picture({ strokes, label }: { strokes: Stroke[]; label: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const sheet = SheetRenderer.finished(strokes);
    const paint = (): void => {
      const c = canvas.current;
      const g = c?.getContext("2d");
      if (!c || !g || !sheet) return;
      fitCanvas(c, c.clientWidth || 1);
      g.imageSmoothingEnabled = true;
      g.drawImage(sheet, 0, 0, c.width, c.height);
    };
    paint();
    addEventListener("resize", paint);
    return () => removeEventListener("resize", paint);
  }, []);
  return (
    <div class="kp-card__pic">
      <canvas ref={canvas} role="img" aria-label={label} />
    </div>
  );
}

function Final({ s }: { s: S<"final"> }) {
  return (
    <div class="kp-center">
      <h1 class="kp-title">{t.tv.final}</h1>
      <ol class={`kp-rank ${s.players.length > 5 ? "is-grid" : ""}`} data-testid="kp-final">
        {s.players.map((p: KpPlayerInfo) => (
          <li key={p.id} class={`${p.left ? "is-left" : ""} ${p.rank === 1 && p.score > 0 ? "is-first" : ""}`} style={{ "--c": playerColor(p.color) }}>
            <em>{p.rank}.</em>
            <span class="kp-avatar" aria-hidden="true">
              {avatarEmoji(p.avatar)}
            </span>
            <b>{p.name}</b>
            <span>{t.stamps(p.score)}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default preactTvView<KpTvState>(KritzelpostTv);
