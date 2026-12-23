// TV-View „Das letzte Prozent“ (1920×1080, 1rem = 1/60 der Höhe laut tv-web).
// Rätsel und Auflösung teilen sich denselben Aufbau: Leiter oben, Rätsel mit Bild in der Mitte, Plätze unten.
// Nur Darstellung des empfangenen Zustands, keine Spielregeln.
import { preactTvView, type TvComponentProps } from "@couchplay/game-sdk/preact";
import type { Player } from "@couchplay/protocol";
import type { ComponentChildren } from "preact";
import { AWARDS, joinNames, t } from "../i18n/de.js";
import type { LpAnswer, LpOutcome, LpPlayerInfo, LpTvState } from "../shared.js";
import { avatarEmoji, ensureStyles, playerColor, progress, secondsLeft, useServerNow } from "../ui/common.js";
import { VisualView } from "../ui/visual.js";
import { TV_CSS } from "./styles.js";

type S<P extends LpTvState["phase"]> = Extract<LpTvState, { phase: P }>;

function ProzentTv({ state, api, players }: TvComponentProps<LpTvState>) {
  ensureStyles("lp-tv-css", TV_CSS);
  const ticking = state !== null && state.phase !== "step" && state.phase !== "reveal";
  const now = Math.max(useServerNow(api.serverNow, ticking), api.serverNow());
  if (!state) return <div class="lp-tv" />;
  let body;
  switch (state.phase) {
    case "intro":
      body = <Intro s={state} now={now} />;
      break;
    case "step":
      body = <Step s={state} />;
      break;
    case "question":
      body = <Question s={state} now={now} live={players} />;
      break;
    case "reveal":
      body = <Reveal s={state} live={players} />;
      break;
    case "final":
      body = <Final s={state} now={now} />;
      break;
  }
  return (
    <div class={`lp-tv lp-tv--${state.phase}`} data-testid="lp-tv" data-phase={state.phase}>
      {body}
    </div>
  );
}

function Avatar({ p, cls = "" }: { p: Pick<LpPlayerInfo, "avatar" | "color" | "name">; cls?: string }) {
  return (
    <span class={`lp-av ${cls}`} style={{ "--c": playerColor(p.color) }} title={p.name}>
      <span aria-hidden="true">{avatarEmoji(p.avatar)}</span>
    </span>
  );
}

/** Leben als Lämpchen: brennt oder ist aus. */
function Lives({ n, max }: { n: number; max: number }) {
  return (
    <span class="lp-lives" role="img" aria-label={t.lives(n)}>
      {Array.from({ length: max }, (_, i) => (
        <i key={i} class={i < n ? "is-on" : ""} />
      ))}
    </span>
  );
}

function Head({ s, children }: { s: S<"step"> | S<"question"> | S<"reveal">; children?: ComponentChildren }) {
  return (
    <header class="lp-head">
      <ol class="lp-ladder">
        {s.ladder.map((l, i) => (
          <li key={l} class={i < s.step ? "is-past" : i === s.step ? "is-now" : ""} aria-current={i === s.step ? "step" : undefined}>
            {i === s.step ? t.percent(l) : l}
          </li>
        ))}
      </ol>
      <span class="lp-spacer" />
      <span class="lp-pot" data-testid="lp-pot">
        {t.tv.pot(s.pot)}
      </span>
      {children}
    </header>
  );
}

const isOffline = (live: readonly Player[], id: string): boolean => live.find((p) => p.id === id)?.connected === false;

function Seat({ p, max, cls, children }: { p: LpPlayerInfo; max: number; cls: string; children?: ComponentChildren }) {
  return (
    <span class={`lp-seat ${cls} ${p.lives === 0 ? "is-out" : ""}`} data-testid={`lp-seat-${p.id}`}>
      <Avatar p={p} />
      <small>{p.name}</small>
      {p.lives === 0 ? <em>{t.tv.out}</em> : <Lives n={p.lives} max={max} />}
      {children}
    </span>
  );
}

function Intro({ s, now }: { s: S<"intro">; now: number }) {
  return (
    <div class="lp-center">
      <h1 class="lp-title">{t.title}</h1>
      <p class="lp-lead">{t.tv.lead(s.ladder.length)}</p>
      <ol class="lp-rules">
        {t.tv.rules(s.maxLives).map((r) => (
          <li key={r}>{r}</li>
        ))}
        <li>{t.tv.joker}</li>
      </ol>
      <p class="lp-starts">
        {t.tv.startsIn} <b>{secondsLeft(s.endsAt, now)}</b>
      </p>
      <div class="lp-seats">
        {s.players.map((p) => (
          <Seat key={p.id} p={p} max={s.maxLives} cls="" />
        ))}
      </div>
    </div>
  );
}

function Step({ s }: { s: S<"step"> }) {
  return (
    <>
      <Head s={s} />
      <div class="lp-center" key={s.step}>
        <strong class="lp-huge" data-testid="lp-level">
          {t.percent(s.level)}
        </strong>
        <p class="lp-lead">{t.tv.stepLead(s.level)}</p>
        {s.jokerNews && <p class="lp-news">{t.tv.jokerNews}</p>}
        {!s.jokerNews && s.pot > 0 && <p class="lp-news is-quiet">{t.tv.stepPot(s.pot)}</p>}
      </div>
    </>
  );
}

const textSize = (text: string): string => (text.length > 210 ? "is-xlong" : text.length > 110 ? "is-long" : "");

function Question({ s, now, live }: { s: S<"question">; now: number; live: readonly Player[] }) {
  const active = s.players.filter((p) => !p.left);
  const done = new Set(s.done);
  const { prompt } = s;
  const secs = secondsLeft(s.endsAt, now);
  const hurry = secs <= 5 ? "is-hurry" : "";
  return (
    <>
      <Head s={s}>
        <span class={`lp-clock ${hurry}`} role="timer" aria-label={t.tv.secondsLeft(secs)} data-testid="lp-clock">
          {secs}
        </span>
      </Head>
      <h2 class={`lp-question ${textSize(prompt.text)}`} data-testid="lp-question">
        {prompt.text}
      </h2>
      <div class="lp-stage">
        {prompt.visual && (
          <div class="lp-visual">
            <VisualView v={prompt.visual} />
          </div>
        )}
        {prompt.options && <Options options={prompt.options} />}
      </div>
      {!prompt.options && <p class="lp-hint">{t.tv.typeHint}</p>}
      <div class="lp-timebar" aria-hidden="true">
        <span class={hurry} style={{ transform: `scaleX(${1 - progress(now, s.endsAt - s.durationMs, s.endsAt)})` }} />
      </div>
      <div class="lp-seats">
        {active.map((p) => (
          <Seat key={p.id} p={p} max={s.maxLives} cls={done.has(p.id) ? "is-done" : isOffline(live, p.id) ? "is-off" : "is-waiting"} />
        ))}
      </div>
      <p class="lp-count" role="status">
        {t.tv.answered(active.filter((p) => done.has(p.id)).length, active.length)}
      </p>
    </>
  );
}

function Options({ options, right = null }: { options: string[]; right?: string | null }) {
  return (
    <ul class={`lp-options ${options.length > 4 || options.some((o) => o.length > 24) ? "is-single" : ""}`}>
      {options.map((o) => (
        <li key={o} class={right === null ? "" : o === right ? "is-right" : "is-dim"}>
          {o}
        </li>
      ))}
    </ul>
  );
}

const answerText = (a: LpAnswer): string => (a.kind === "text" ? a.text : t[a.kind]);

function Reveal({ s, live }: { s: S<"reveal">; live: readonly Player[] }) {
  const { prompt, solution } = s;
  const byId = new Map(s.players.map((p) => [p.id, p]));
  const outcomes = new Map<string, LpOutcome>(s.outcomes.map((o) => [o.playerId, o]));
  const winners = s.jackpot?.playerIds.map((id) => byId.get(id)?.name ?? "") ?? [];
  return (
    <>
      <Head s={s} />
      <h2 class={`lp-question lp-question--small ${textSize(prompt.text)}`}>{prompt.text}</h2>
      <div class="lp-stage lp-stage--reveal">
        {prompt.visual && (
          <div class="lp-visual">
            <VisualView v={prompt.visual} />
          </div>
        )}
        <div class="lp-solution" data-testid="lp-solution">
          <span>{t.tv.solution}</span>
          <b>{solution.answer}</b>
          <p>{solution.explanation}</p>
        </div>
      </div>
      <p class={`lp-verdict ${winners.length > 0 ? "is-jackpot" : ""}`} role="status" data-testid="lp-verdict">
        {winners.length > 0
          ? t.tv.jackpot(joinNames(winners), s.jackpot!.share, winners.length > 1)
          : `${t.tv.solvedBy(s.outcomes.filter((o) => o.correct).length, s.outcomes.length)}${s.jackpot && s.pot > 0 ? ` ${t.tv.noJackpot}` : ""}`}
      </p>
      <div class="lp-seats lp-seats--reveal">
        {s.players.flatMap((p) => {
          const o = outcomes.get(p.id);
          if (!o) return [];
          return [
            <Seat key={p.id} p={p} max={s.maxLives} cls={`${o.correct ? "is-right" : o.answer.kind === "text" || o.answer.kind === "none" ? "is-wrong" : ""} ${o.lostLife ? "is-hit" : ""} ${isOffline(live, p.id) ? "is-off" : ""}`}>
              <b class="lp-given">{answerText(o.answer)}</b>
              <span class="lp-points">{o.delta > 0 ? t.delta(o.delta) : t.points(p.score)}</span>
            </Seat>,
          ];
        })}
      </div>
    </>
  );
}

function Final({ s, now }: { s: S<"final">; now: number }) {
  const byId = new Map(s.players.map((p) => [p.id, p]));
  const names = (ids: string[]): string => joinNames(ids.map((id) => byId.get(id)?.name ?? ""));
  return (
    <div class="lp-center lp-final">
      <h1 class="lp-title lp-title--mid">{t.tv.final}</h1>
      {s.champions.length > 0 && <p class="lp-lead">{t.tv.champions(names(s.champions), s.champions.length > 1)}</p>}
      <ol class={`lp-list ${s.players.length > 5 ? "is-dense" : ""}`}>
        {s.players.map((p, i) => (
          <li key={p.id} class={`lp-rank ${p.rank === 1 ? "is-first" : ""} ${p.left ? "is-left" : ""}`} style={{ animationDelay: `${i * 90}ms` }}>
            <span class="lp-rank__no">{t.rank(p.rank)}</span>
            <Avatar p={p} cls="lp-av--mid" />
            <span class="lp-rank__name">
              {p.name}
              {p.left && <small> ({t.tv.left})</small>}
            </span>
            {!p.left && p.lives > 0 && <Lives n={p.lives} max={s.maxLives} />}
            <span class="lp-rank__score">{t.points(p.score)}</span>
          </li>
        ))}
      </ol>
      <div class="lp-awards" data-testid="lp-awards">
        {s.awards.map((a) => (
          <div key={a.kind} class="lp-award">
            <span class="lp-award__icon" aria-hidden="true">
              {AWARDS[a.kind].icon}
            </span>
            <span class="lp-award__text">
              <b>{AWARDS[a.kind].title}</b>
              <span>{names(a.playerIds)}</span>
              <small>{AWARDS[a.kind].detail(a.count)}</small>
            </span>
          </div>
        ))}
      </div>
      <div class="lp-timebar" role="progressbar" aria-label={t.tv.finalProgress}>
        <span style={{ transform: `scaleX(${progress(now, s.endsAt - s.durationMs, s.endsAt)})` }} />
      </div>
    </div>
  );
}

export default preactTvView<LpTvState>(ProzentTv);
