// TV-View „Reingefallen!“ (1920×1080, 1rem = 1/60 der Höhe laut tv-web).
// Anweisung als großes Warnschild, darunter das, was es zu sehen gibt, und die Knöpfe zum Mitlesen.
// Auflösung: Lösung, Erklärung und alle Spieler – um die Reingefallenen schnappt das Fangeisen zu.
// Nur Darstellung des empfangenen Zustands – keine Spielregeln.
import { preactTvView, type TvComponentProps } from "@couchplay/game-sdk/preact";
import type { Player } from "@couchplay/protocol";
import { COLOR_HEX, COLOR_SHAPE } from "../constants.js";
import { KIND_LABELS, LIGHT_NAMES, OUTCOMES, t } from "../i18n/de.js";
import type { Pad, RfPlayerInfo, RfTvState, Stage, Tile } from "../shared.js";
import { JAWS_CSS, Jaws, avatarEmoji, ensureStyles, playerColor, progress, secondsLeft, useServerNow } from "../ui/common.js";
import { TV_CSS } from "./styles.js";

type S<P extends RfTvState["phase"]> = Extract<RfTvState, { phase: P }>;
type Live = readonly Player[];

const isOffline = (live: Live, id: string): boolean => live.find((p) => p.id === id)?.connected === false;
/** Feste Reihenfolge der Spieler in der Fußzeile (die Rangliste würde sie jedes Mal umsortieren). */
const inRoomOrder = (list: readonly RfPlayerInfo[], live: Live): RfPlayerInfo[] => {
  const pos = (id: string): number => live.findIndex((p) => p.id === id);
  return list.filter((p) => !p.left).sort((a, b) => pos(a.id) - pos(b.id));
};

function ReingefallenTv({ state, api, players }: TvComponentProps<RfTvState>) {
  ensureStyles("rf-tv-css", JAWS_CSS + TV_CSS);
  const phase = state?.phase;
  const now = useServerNow(api.serverNow, phase === "intro" || phase === "watch" || phase === "play" || phase === "final");
  if (!state) return <div class="rf-tv" />;
  let body;
  switch (state.phase) {
    case "intro":
      body = <Intro s={state} now={now} />;
      break;
    case "ready":
      body = (
        <div class="rf-ready">
          <p>{t.task(state.index, state.total)}</p>
          <h1 class="rf-ready__sign">{KIND_LABELS[state.kind]}</h1>
        </div>
      );
      break;
    case "watch":
      body = (
        <>
          <Head s={state} now={now} timed={state} />
          <h2 class="rf-sign is-short">{t.tv.watch}</h2>
          <Items items={state.items} />
        </>
      );
      break;
    case "play":
      body = <Play s={state} now={now} live={players} />;
      break;
    case "reveal":
      body = <Reveal key={`r${state.index}`} s={state} live={players} />;
      break;
    case "standings":
      body = <Standings s={state} live={players} />;
      break;
    case "final":
      body = <Final s={state} now={now} />;
      break;
  }
  return (
    <div class={`rf-tv rf-tv--${state.phase}`} data-testid="rf-tv" data-phase={state.phase}>
      {body}
    </div>
  );
}

function Avatar({ p, cls = "", children }: { p: Pick<RfPlayerInfo, "avatar" | "color" | "name">; cls?: string; children?: preact.ComponentChildren }) {
  return (
    <span class={`rf-av ${cls}`} style={{ "--c": playerColor(p.color) }} title={p.name}>
      <span aria-hidden="true">{avatarEmoji(p.avatar)}</span>
      {children}
    </span>
  );
}

function Head({ s, now, timed }: { s: S<"watch"> | S<"play"> | S<"reveal">; now?: number; timed?: { endsAt: number; durationMs: number } }) {
  const secs = timed && now !== undefined ? secondsLeft(timed.endsAt, now) : null;
  return (
    <header class="rf-head">
      <span class="rf-kind" data-testid="rf-kind" data-kind={s.kind}>
        {KIND_LABELS[s.kind]}
      </span>
      <span class="rf-count">{t.task(s.index, s.total)}</span>
      {secs !== null && timed && now !== undefined && (
        <>
          <span class="rf-timebar" aria-hidden="true">
            <span style={{ transform: `scaleX(${1 - progress(now, timed.endsAt - timed.durationMs, timed.endsAt)})` }} />
          </span>
          <span class={`rf-clock ${secs <= 3 ? "is-hurry" : ""}`} role="timer" aria-label={t.tv.secondsLeft(secs)} data-testid="rf-clock">
            {secs}
          </span>
        </>
      )}
    </header>
  );
}

const signSize = (text: string): string => (text.length < 55 ? "is-short" : text.length > 105 ? "is-long" : "");

function Sign({ text }: { text: string }) {
  return (
    <h2 class={`rf-sign ${signSize(text)}`} data-testid="rf-instruction">
      {text}
    </h2>
  );
}

function Items({ items, small = false }: { items: readonly string[]; small?: boolean }) {
  return (
    <div class={`rf-items ${small ? "is-small" : ""}`} data-testid="rf-items">
      {items.map((icon, i) => (
        <span key={i}>{icon}</span>
      ))}
    </div>
  );
}

function StageView({ stage }: { stage: Stage }) {
  switch (stage.type) {
    case "none":
      return null;
    case "word":
      return (
        <div class="rf-stage rf-word" style={{ color: COLOR_HEX[stage.ink] }} data-testid="rf-stage" data-ink={stage.ink}>
          <span class="rf-word__shape" aria-hidden="true">
            {COLOR_SHAPE[stage.ink]}
          </span>
          {stage.text}
        </div>
      );
    case "text":
      return (
        <div class={`rf-stage rf-text ${stage.text.length > 20 ? "is-sentence" : ""}`} data-testid="rf-stage">
          {stage.text}
        </div>
      );
    case "light":
      return (
        <div class="rf-stage rf-lightbox" data-testid="rf-light" data-light={stage.light}>
          <span class={`rf-light is-${stage.light}`}>{LIGHT_NAMES[stage.light]}</span>
        </div>
      );
  }
}

function PadView({ pad, solution }: { pad: Pad; solution?: readonly number[] }) {
  if (pad.mode === "count") return null;
  if (pad.mode === "button") {
    return (
      <div class="rf-padbutton" aria-hidden="true">
        {pad.tiles[0]?.text}
      </div>
    );
  }
  const state = (tile: Tile): string => (!solution || pad.mode === "sequence" ? "" : solution.includes(tile.id) ? "is-right" : "is-wrong");
  return (
    <div class={`rf-pad rf-pad--${pad.cols} ${pad.tiles.length > 6 ? "is-dense" : ""}`} data-testid="rf-pad">
      {pad.tiles.map((tile) => (
        <span
          key={tile.id}
          class={`rf-tile ${tile.color ? "is-color" : ""} ${tile.icon ? "is-icon" : ""} ${tile.size ? `is-${tile.size}` : ""} ${state(tile)}`}
          style={tile.color ? { "--c": COLOR_HEX[tile.color] } : undefined}
        >
          {solution && pad.mode === "sequence" && <b class="rf-tile__order">{solution.indexOf(tile.id) + 1}</b>}
          {tile.color && (
            <span class="rf-tile__shape" aria-hidden="true">
              {COLOR_SHAPE[tile.color]}
            </span>
          )}
          {tile.text ?? tile.icon}
        </span>
      ))}
    </div>
  );
}

function Play({ s, now, live }: { s: S<"play">; now: number; live: Live }) {
  const people = inRoomOrder(s.players, live);
  const done = new Set(s.done);
  return (
    <>
      <Head s={s} now={now} timed={s} />
      <Sign text={s.instruction} />
      <div class="rf-main">
        <StageView stage={s.stage} />
        {s.stage.type !== "light" && <PadView pad={s.pad} />}
      </div>
      <footer class="rf-strip" role="status">
        {people.map((p) => (
          <span key={p.id} class="rf-strip__item" data-testid={`rf-player-${p.id}`} data-done={done.has(p.id) ? "1" : "0"}>
            <Avatar p={p} cls={done.has(p.id) ? "is-done" : isOffline(live, p.id) ? "is-off" : ""}>
              {done.has(p.id) && <span class="rf-av__check">✓</span>}
            </Avatar>
            <small>{p.name}</small>
          </span>
        ))}
        <span class="rf-strip__label">{s.quiet ? t.tv.quiet : t.tv.done(s.done.length, people.length)}</span>
      </footer>
    </>
  );
}

function Reveal({ s, live }: { s: S<"reveal">; live: Live }) {
  const people = inRoomOrder(s.players, live);
  const byId = new Map(s.results.map((r) => [r.playerId, r]));
  const traps = s.results.filter((r) => r.outcome === "trap").length;
  const showPad = s.pad.mode === "single" || s.pad.mode === "sequence";
  return (
    <>
      <Head s={s} />
      <Sign text={s.instruction} />
      <div class="rf-main rf-main--reveal">
        <div class="rf-main__left">
          {s.items && <Items items={s.items} small />}
          {s.stage.type !== "light" && <StageView stage={s.stage} />}
          {showPad && !s.items && <PadView pad={s.pad} solution={s.solution} />}
        </div>
        <div class="rf-solution">
          <small>{t.tv.solution}</small>
          <strong class={s.answer.length > 22 ? "is-long" : ""} data-testid="rf-answer">
            {s.answer}
          </strong>
          <p>{s.why}</p>
        </div>
      </div>
      <p class="rf-verdict" role="status">
        {traps === 0 ? t.tv.nobodyTrapped : t.tv.trapped(traps)}
      </p>
      <footer class="rf-results">
        {people.map((p) => {
          const r = byId.get(p.id);
          if (!r) return null;
          return (
            <div key={p.id} class={`rf-res is-${r.outcome}`} data-testid={`rf-result-${p.id}`} data-outcome={r.outcome}>
              <Avatar p={p}>
                {r.outcome === "trap" && <Jaws shut />}
                {r.outcome === "ok" && <span class="rf-av__check">✓</span>}
              </Avatar>
              <span class="rf-res__name">{p.name}</span>
              <span class="rf-res__out">{r.outcome === "ok" ? t.delta(r.points) : OUTCOMES[r.outcome]}</span>
              <span class="rf-res__did">{r.outcome === "trap" && r.points < 0 ? `${r.did} (${t.delta(r.points)})` : r.did}</span>
            </div>
          );
        })}
      </footer>
    </>
  );
}

function Intro({ s, now }: { s: S<"intro">; now: number }) {
  return (
    <div class="rf-intro">
      <h1 class="rf-title">{t.title}</h1>
      <p class="rf-lead">{t.tv.introLead(s.total)}</p>
      <ul class="rf-rules">
        {[...t.tv.introRules, s.penalty ? t.tv.introPenalty : t.tv.introNoPenalty].map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
      <p class="rf-starts">
        {t.tv.startsIn} <b>{secondsLeft(s.endsAt, now)}</b>
      </p>
      <div class="rf-strip">
        {s.players.map((p) => (
          <span key={p.id} class="rf-strip__item">
            <Avatar p={p} />
            <small>{p.name}</small>
          </span>
        ))}
      </div>
    </div>
  );
}

function Standings({ s, live }: { s: S<"standings">; live: Live }) {
  const twoCols = s.players.length > 5;
  return (
    <div class="rf-ranking">
      <h1 class="rf-title is-small">{t.tv.standings}</h1>
      <p class="rf-sub">{t.tv.standingsAfter(s.index, s.total)}</p>
      <ol class={`rf-list ${twoCols ? "rf-list--2" : ""}`} style={{ gridTemplateRows: twoCols ? `repeat(${Math.ceil(s.players.length / 2)}, auto)` : "none" }}>
        {s.players.map((p) => (
          <li key={p.id} class={`rf-row ${p.left ? "is-left" : ""} ${p.rank === 1 ? "is-first" : ""}`} style={{ "--c": playerColor(p.color) }}>
            <span class="rf-row__rank">{t.rank(p.rank)}</span>
            <Avatar p={p} cls={isOffline(live, p.id) || p.left ? "is-off" : ""} />
            <span class="rf-row__name">
              {p.name}
              {p.left && <small> ({t.left})</small>}
            </span>
            <span class="rf-row__score">{p.score}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Final({ s, now }: { s: S<"final">; now: number }) {
  const share = progress(now, s.endsAt - s.durationMs, s.endsAt);
  const top = s.players.slice(0, 3);
  // Klassische Podest-Anordnung: 2 – 1 – 3
  const order = [top[1], top[0], top[2]].filter((p): p is RfPlayerInfo => p !== undefined);
  const rest = s.players.slice(3);
  const byId = new Map(s.players.map((p) => [p.id, p]));
  return (
    <div class="rf-final">
      <h1 class="rf-title is-small">{t.tv.final}</h1>
      <div class="rf-final__body">
        <section class="rf-final__left">
          <div class="rf-podium">
            {order.map((p) => (
              <div key={p.id} class={`rf-step r${Math.min(p.rank, 3)} ${p.left ? "is-left" : ""}`} style={{ "--c": playerColor(p.color) }}>
                <Avatar p={p} />
                <span class="rf-step__name">{p.name}</span>
                <span class="rf-step__score">{t.points(p.score)}</span>
                <span class="rf-step__block">{p.rank}</span>
              </div>
            ))}
          </div>
          {rest.length > 0 && (
            <div class="rf-rest">
              {rest.map((p) => (
                <span key={p.id} class="rf-pill">
                  <span>{t.rank(p.rank)}</span>
                  <Avatar p={p} cls="is-mini" />
                  <span class="rf-pill__name">{p.name}</span>
                  <span class="rf-pill__pts">{p.score}</span>
                </span>
              ))}
            </div>
          )}
        </section>
        <section class="rf-final__right">
          <h2 class="rf-final__h">{t.tv.awards}</h2>
          {!s.awards.some((a) => a.id === "falle") && <p class="rf-sub">{t.tv.noTraps}</p>}
          {s.awards.map((a) => {
            const winners = a.playerIds.map((id) => byId.get(id)).filter((p): p is RfPlayerInfo => p !== undefined);
            return (
              <div key={a.id} class={`rf-award is-${a.id}`} data-testid={`rf-award-${a.id}`}>
                <div class="rf-award__who">
                  {winners.slice(0, 2).map((p) => (
                    <Avatar key={p.id} p={p}>
                      {a.id === "falle" && <Jaws shut />}
                    </Avatar>
                  ))}
                </div>
                <div class="rf-award__text">
                  <strong>{t.awards[a.id].name}</strong>
                  <span>{t.tv.winners(winners.map((p) => p.name))}</span>
                  <small>{t.awards[a.id].value(a.value)}</small>
                </div>
              </div>
            );
          })}
        </section>
      </div>
      <div class="rf-finalbar" role="progressbar" aria-label={t.tv.finalProgress} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(share * 100)}>
        <span style={{ transform: `scaleX(${share})` }} />
      </div>
    </div>
  );
}

export default preactTvView<RfTvState>(ReingefallenTv);
