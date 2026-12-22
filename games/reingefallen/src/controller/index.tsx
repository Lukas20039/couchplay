// Controller-View „Reingefallen!“ (Hochformat).
// Oben die Anweisung als Warnschild, darunter das Bedienfeld. Nach dem Abgeben steht nur „Abgegeben!“ da – ob es
// gestimmt hat, weiß auch das Handy erst mit der Auflösung; bei einem Fehler schnappt das Fangeisen zu.
import { preactControllerView, type ControllerComponentProps } from "@couchplay/game-sdk/preact";
import { useEffect, useRef, useState } from "preact/hooks";
import { COLOR_HEX, COLOR_SHAPE } from "../constants.js";
import { OUTCOMES, t } from "../i18n/de.js";
import { loadSeen, packSeen, rememberSeen } from "../seen.js";
import type { Outcome, RfInput, RfPlayerView, Tile } from "../shared.js";
import { JAWS_CSS, Jaws, ensureStyles } from "../ui/common.js";
import { CONTROLLER_CSS } from "./styles.js";

type Props = ControllerComponentProps<RfPlayerView, RfInput>;
type V<P extends RfPlayerView["phase"]> = Extract<RfPlayerView, { phase: P }>;

const VIBRATION: Record<Outcome, number | number[]> = { ok: [50, 40, 50], trap: 300, miss: 120 };

function ReingefallenController({ view, api, error }: Props) {
  ensureStyles("rf-ctl-css", JAWS_CSS + CONTROLLER_CSS);

  // Gedächtnis: einmal je Spiel melden (im Intro), jede gestellte Fangfrage merken.
  const reported = useRef(false);
  const hasView = view !== null;
  useEffect(() => {
    if (!hasView || reported.current) return;
    reported.current = true;
    api.sendInput({ type: "seen", ids: packSeen(loadSeen(storage())) });
  }, [hasView]);
  const questionId = view?.phase === "play" ? view.questionId : null;
  useEffect(() => {
    if (questionId) rememberSeen(storage(), questionId);
  }, [questionId]);

  const outcome = view?.phase === "reveal" ? view.outcome : null;
  const index = view?.index;
  useEffect(() => {
    if (outcome) api.vibrate(VIBRATION[outcome]);
  }, [outcome, index]);

  if (!view) {
    return (
      <div class="rf-ctl">
        <p class="rf-msg">{t.controller.loading}</p>
      </div>
    );
  }
  let body;
  switch (view.phase) {
    case "intro":
      body = <p class="rf-msg">{t.controller.intro}</p>;
      break;
    case "ready":
      body = <p class="rf-msg rf-big">{t.controller.ready}</p>;
      break;
    case "watch":
      body = <p class="rf-msg rf-big">{t.controller.watch}</p>;
      break;
    case "play":
      body = <Play key={`p${view.index}`} v={view} api={api} rejected={error !== null} />;
      break;
    case "reveal":
      body = <Reveal v={view} />;
      break;
    case "standings":
      body = <p class="rf-msg rf-big">{t.controller.standings(view.rank, view.playerCount)}</p>;
      break;
    case "final":
      body = (
        <div class="rf-result" data-testid="rf-final">
          <strong>{t.controller.finalTitle}</strong>
          <span>{t.controller.standings(view.rank, view.playerCount)}</span>
          <span class="rf-gain">{t.points(view.score)}</span>
          <span>{t.controller.summary(view.right, view.traps)}</span>
          {view.awards.map((a) => (
            <span key={a} class="rf-award">
              {t.awards[a].name}
            </span>
          ))}
        </div>
      );
      break;
  }
  return (
    <div class={`rf-ctl rf-ctl--${view.phase}`} data-testid="rf-controller" data-phase={view.phase}>
      <header class="rf-top">
        <span>{view.phase === "intro" ? t.title : t.task(view.index, view.total)}</span>
        <span>{t.points(view.score)}</span>
      </header>
      {body}
    </div>
  );
}

function Play({ v, api, rejected }: { v: V<"play">; api: Props["api"]; rejected: boolean }) {
  const n = v.index;
  // Sofort reagieren, ohne auf den Server zu warten; bei einer Ablehnung zurücknehmen.
  const [picked, setPicked] = useState<number | null>(null);
  const [tapped, setTapped] = useState<number[]>([]);
  const [finished, setFinished] = useState(false);
  useEffect(() => {
    if (!rejected) return;
    setPicked(null);
    setTapped([]);
    setFinished(false);
  }, [rejected]);

  const { mode, tiles, cols } = v.pad;
  const progress = [...v.progress, ...tapped.filter((id) => !v.progress.includes(id))];
  const done = v.done || picked !== null || finished;
  const chosen = tiles.find((x) => x.id === (v.picked ?? picked));

  const tap = (id: number): void => {
    if (done) return;
    if (mode === "sequence") {
      if (progress.includes(id)) return;
      setTapped([...tapped, id]);
    } else if (mode !== "count") setPicked(id);
    api.vibrate(25);
    api.sendInput({ type: "tap", n, id });
  };

  let pad;
  if (done) {
    pad = (
      <div class="rf-locked" role="status" data-testid="rf-locked">
        <strong>{t.controller.locked}</strong>
        {mode === "single" && chosen && <span class="rf-locked__pick">{chosen.text ?? chosen.icon}</span>}
        <small>{t.controller.lockedHint}</small>
      </div>
    );
  } else if (mode === "count" || mode === "button") {
    pad = (
      <div class="rf-onebutton">
        <button type="button" class="rf-push" data-testid="rf-tile-0" onClick={() => tap(0)}>
          {tiles[0]?.text}
        </button>
        {mode === "count" && (
          <div class="rf-actions">
            <button type="button" class="rf-action" data-testid="rf-reset" onClick={() => api.sendInput({ type: "reset", n })}>
              {t.controller.reset}
            </button>
            <button
              type="button"
              class="rf-action is-main"
              data-testid="rf-done"
              onClick={() => {
                api.vibrate(25);
                api.sendInput({ type: "done", n });
              }}
            >
              {t.controller.done}
            </button>
          </div>
        )}
      </div>
    );
  } else {
    pad = (
      <div class={`rf-pad rf-pad--${cols}`}>
        {tiles.map((tile) => (
          <PadTile key={tile.id} tile={tile} used={progress.includes(tile.id)} onTap={() => tap(tile.id)} />
        ))}
      </div>
    );
  }
  return (
    <>
      <div class="rf-time" aria-hidden="true">
        <Drain key={v.endsAt} remaining={Math.max(0, v.endsAt - api.serverNow())} durationMs={v.durationMs} />
      </div>
      <h2 class={`rf-sign ${v.instruction.length > 85 ? "is-long" : ""}`} data-testid="rf-instruction">
        {v.instruction}
      </h2>
      {v.lookAtTv && !done && <p class="rf-hint">{t.controller.lookAtTv}</p>}
      {pad}
    </>
  );
}

function PadTile({ tile, used, onTap }: { tile: Tile; used: boolean; onTap: () => void }) {
  return (
    <button
      type="button"
      class={`rf-tile ${tile.color ? "is-color" : ""} ${tile.icon ? "is-icon" : ""} ${tile.size ? `is-${tile.size}` : ""} ${used ? "is-used" : ""}`}
      style={tile.color ? { "--c": COLOR_HEX[tile.color] } : undefined}
      disabled={used}
      data-testid={`rf-tile-${tile.id}`}
      onClick={onTap}
    >
      {tile.color && (
        <span class="rf-tile__shape" aria-hidden="true">
          {COLOR_SHAPE[tile.color]}
        </span>
      )}
      <span>{tile.text ?? tile.icon}</span>
    </button>
  );
}

function Reveal({ v }: { v: V<"reveal"> }) {
  return (
    <div class={`rf-result is-${v.outcome}`} role="status" data-testid="rf-result" data-outcome={v.outcome}>
      <span class="rf-badge">
        {v.outcome === "trap" && <Jaws shut />}
        <b>{t.delta(v.points)}</b>
      </span>
      <strong>{OUTCOMES[v.outcome]}</strong>
      <span class="rf-did">{t.controller.you(v.did)}</span>
      <span class="rf-answer">
        <small>{t.controller.solution}</small> {v.answer}
      </span>
      <span class="rf-why">{v.why}</span>
    </div>
  );
}

/** Ablaufbalken: Startwerte einmal je Frist festhalten, sonst liefe die Animation bei jedem Rendern neu an. */
function Drain({ remaining, durationMs }: { remaining: number; durationMs: number }) {
  const [start] = useState(() => ({ remaining, share: Math.min(1, remaining / durationMs) }));
  return <span style={{ transform: `scaleX(${start.share})`, animation: `rf-drain ${start.remaining}ms linear forwards` }} />;
}

function storage(): Storage | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

export default preactControllerView<RfPlayerView, RfInput>(ReingefallenController);
