// Controller-View „Kritzelpost“ (Hochformat): Satz schreiben, zeichnen (drawpad.tsx), Bild beschreiben, stempeln.
import { preactControllerView, type ControllerComponentProps } from "@couchplay/game-sdk/preact";
import { useEffect, useRef, useState } from "preact/hooks";
import { TEXT_MAX } from "../constants.js";
import { t } from "../i18n/de.js";
import type { KpInput, KpPlayerView, Stroke } from "../shared.js";
import { fitCanvas, SheetRenderer } from "../ui/canvas.js";
import { ensureStyles, useServerNow } from "../ui/common.js";
import { DrawPad } from "./drawpad.js";
import { CONTROLLER_CSS } from "./styles.js";

type Props = ControllerComponentProps<KpPlayerView, KpInput>;
type Api = Props["api"];
type Work = Extract<KpPlayerView, { phase: "work" }>;
type TextTask = Extract<Work, { task: "write" | "describe" }>;

function KritzelpostController({ view, api }: Props) {
  ensureStyles("kp-ctl-css", CONTROLLER_CSS);
  const timed = view?.phase === "work" || view?.phase === "vote";
  const now = useServerNow(api.serverNow, timed);

  // Kurz vibrieren, wenn eine neue Aufgabe oder Abstimmung wartet.
  const cue = view?.phase === "work" ? `w${view.step}` : view?.phase === "vote" ? `v${view.letter}` : null;
  useEffect(() => {
    if (cue) api.vibrate(60);
  }, [cue]);

  if (!view) {
    return (
      <div class="kp-ctl">
        <Message title={t.controller.loading} />
      </div>
    );
  }
  return (
    <div class="kp-ctl" data-testid="kp-controller" data-phase={view.phase} data-task={view.phase === "work" ? view.task : undefined}>
      <header class="kp-top">
        <span>{view.phase === "work" ? t.station(view.step, view.steps) : t.title}</span>
        <span>{t.stamps(view.score)}</span>
      </header>
      <Body view={view} api={api} now={now} />
    </div>
  );
}

function Body({ view, api, now }: { view: KpPlayerView; api: Api; now: number }) {
  switch (view.phase) {
    case "intro":
      return <Message icon="✉️" title={t.controller.introTitle} sub={t.controller.intro} />;
    case "work":
      if (view.done) return <Message icon="📮" title={t.controller.sent} sub={t.controller.sentSub} testid="kp-sent" good />;
      return (
        <>
          <TimeBar endsAt={view.endsAt} durationMs={view.durationMs} now={now} />
          {view.task === "draw" ? (
            <div class="kp-task kp-draw" key={view.step}>
              <p class="kp-order" data-testid="kp-order">
                {t.controller.drawLead} {view.text}
              </p>
              <DrawPad v={view} api={api} locked={now >= view.endsAt} />
            </div>
          ) : (
            <TextTaskScreen key={view.step} v={view} api={api} late={now >= view.endsAt} />
          )}
        </>
      );
    case "deliver":
      return <Message icon="📬" title={view.mine ? t.controller.deliverMine : t.controller.deliver(view.owner)} sub={t.controller.lookUp} />;
    case "vote":
      return <Vote key={view.letter} v={view} api={api} now={now} />;
    case "stamps":
      return <Message icon="📮" title={view.gained > 0 ? t.controller.gained(view.gained) : t.controller.gainedNone} good={view.gained > 0} />;
    case "final":
      return <Message icon="🏆" title={t.controller.finalTitle} sub={t.controller.standings(view.rank, view.playerCount)} good />;
  }
}

function Message({ icon, title, sub, testid, good }: { icon?: string; title: string; sub?: string; testid?: string; good?: boolean }) {
  return (
    <div class={`kp-msg ${good ? "is-good" : ""}`} role="status" data-testid={testid}>
      {icon && <i aria-hidden="true">{icon}</i>}
      <strong>{title}</strong>
      {sub && <span>{sub}</span>}
    </div>
  );
}

function TimeBar({ endsAt, durationMs, now }: { endsAt: number; durationMs: number; now: number }) {
  return (
    <div class="kp-time" aria-hidden="true">
      <Drain key={endsAt} remaining={Math.max(0, endsAt - now)} durationMs={durationMs} />
    </div>
  );
}

/** Startwerte einmal je Frist festhalten – sonst liefe die Animation bei jedem Tick schneller als die Uhr. */
function Drain({ remaining, durationMs }: { remaining: number; durationMs: number }) {
  const [start] = useState(() => ({ remaining, share: Math.min(1, remaining / durationMs) }));
  return <span style={{ transform: `scaleX(${start.share})`, animation: `kp-drain ${start.remaining}ms linear forwards` }} />;
}

/** Satz schreiben bzw. Bild beschreiben. Bei Zeitablauf wird der Entwurf automatisch eingeworfen. */
function TextTaskScreen({ v, api, late }: { v: TextTask; api: Api; late: boolean }) {
  const [text, setText] = useState("");
  const [idea, setIdea] = useState(0);
  const sent = useRef(false);
  const clean = text.trim();
  const submit = (): void => {
    if (sent.current || clean === "") return;
    sent.current = true;
    api.sendInput({ type: "text", text: clean.slice(0, TEXT_MAX) });
  };
  useEffect(() => {
    if (late) submit();
  }, [late]);

  const describe = v.task === "describe";
  return (
    <form
      class="kp-task"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <p class="kp-lead">{describe ? t.controller.describeLead : t.controller.writeLead}</p>
      {v.task === "describe" && <Look strokes={v.strokes} />}
      <div class="kp-paper">
        <textarea
          class="kp-text"
          value={text}
          maxLength={TEXT_MAX}
          disabled={late}
          placeholder={describe ? t.controller.describePlaceholder : t.controller.writePlaceholder}
          aria-label={t.controller.textLabel}
          enterkeyhint="send"
          data-testid="kp-text"
          onInput={(e) => setText(e.currentTarget.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter" || e.isComposing) return;
            e.preventDefault();
            submit();
          }}
        />
        <small>{t.controller.left(TEXT_MAX - text.length)}</small>
      </div>
      {v.task === "write" && (
        <button
          type="button"
          class="kp-idea"
          data-testid="kp-idea"
          disabled={late}
          onClick={() => {
            setText(v.ideas[idea % v.ideas.length] ?? "");
            setIdea(idea + 1);
          }}
        >
          {t.controller.idea}
        </button>
      )}
      <button type="submit" class="kp-main" data-testid="kp-send" disabled={late || clean === ""}>
        {t.controller.textDone}
      </button>
    </form>
  );
}

/** Zeichnung der vorigen Station, so groß wie der freie Platz erlaubt. */
function Look({ strokes }: { strokes: Stroke[] }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const renderer = useRef(new SheetRenderer());
  const empty = strokes.length === 0;
  useEffect(() => {
    if (empty) return;
    const fit = (): void => {
      const el = wrap.current;
      const c = canvas.current;
      if (!el || !c) return;
      const px = Math.max(1, Math.floor(Math.min(el.clientWidth, el.clientHeight)));
      c.style.width = c.style.height = `${px}px`;
      fitCanvas(c, px);
      renderer.current.render(c, strokes, 0);
    };
    fit();
    addEventListener("resize", fit);
    return () => removeEventListener("resize", fit);
  }, [empty]);
  if (empty) return <p class="kp-empty">{t.controller.emptySheet}</p>;
  return (
    <div class="kp-look" ref={wrap}>
      <canvas ref={canvas} role="img" aria-label={t.controller.drawingLabel} data-testid="kp-look" />
    </div>
  );
}

function Vote({ v, api, now }: { v: Extract<KpPlayerView, { phase: "vote" }>; api: Api; now: number }) {
  if (v.picked !== null) return <Message icon="📮" title={t.controller.voted} sub={t.controller.votedSub} testid="kp-voted" good />;
  if (v.options.length === 0) return <Message title={t.controller.voteNone} sub={t.controller.votedSub} />;
  return (
    <>
      <TimeBar endsAt={v.endsAt} durationMs={v.durationMs} now={now} />
      <p class="kp-lead">{t.controller.voteLead}</p>
      <div class="kp-options">
        {v.options.map((o) => (
          <button key={o.step} type="button" class="kp-option" data-testid={`kp-vote-${o.step}`} onClick={() => api.sendInput({ type: "vote", step: o.step })}>
            <b>{o.step + 1}</b>
            <span>
              {o.kind === "text" ? o.text : `🖼️ ${t.controller.voteDrawing}`}
              <small>{o.author}</small>
            </span>
          </button>
        ))}
      </div>
    </>
  );
}

export default preactControllerView<KpPlayerView, KpInput>(KritzelpostController);
