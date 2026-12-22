// TV-View „Drüber oder drunter“ (1920×1080, 1rem = 1/60 der Höhe laut tv-web).
// Bild: links die Etage mit dem bekannten Wert, rechts ein Liftschacht. Der nächste Eintrag steckt in der Kabine;
// in der Auflösung zählt sein Wert hoch, die Kabine zittert und fährt dann hinauf (drüber) oder hinunter (drunter).
// Nur Darstellung des empfangenen Zustands – keine Spielregeln. Die Animation läuft relativ zu countAt (Serverzeit),
// ein TV-Reconnect setzt also an der richtigen Stelle ein.
import { preactTvView, type TvComponentProps } from "@couchplay/game-sdk/preact";
import type { Player } from "@couchplay/protocol";
import type { ComponentChildren } from "preact";
import { RIDE_FROM, countValue, decimalsOf, formatValue, liftPosition } from "../format.js";
import { CATEGORY_LABELS, t } from "../i18n/de.js";
import type { DdPlayerInfo, DdResult, DdTvState } from "../shared.js";
import { avatarEmoji, ensureStyles, playerColor, progress, secondsLeft, useServerNow } from "../ui/common.js";
import { TV_CSS } from "./styles.js";

type S<P extends DdTvState["phase"]> = Extract<DdTvState, { phase: P }>;
type StepState = S<"tip"> | S<"reveal">;

/** Fahrweg der Kabine nach oben/unten (rem). */
const TRAVEL = 8.2;

const isOffline = (live: readonly Player[], id: string): boolean => live.find((p) => p.id === id)?.connected === false;

function DrueberDrunterTv({ state, api, players }: TvComponentProps<DdTvState>) {
  ensureStyles("dd-tv-css", TV_CSS);
  // Feine Uhr nur, solange der Wert zählt.
  const counting = state?.phase === "reveal" && api.serverNow() < state.resultAt + 300;
  const ticking = state !== null && (counting || state.phase === "intro" || state.phase === "tip" || state.phase === "final");
  const now = Math.max(useServerNow(api.serverNow, ticking, counting ? 50 : 250), api.serverNow());
  if (!state) return <div class="dd-tv" />;
  let body;
  switch (state.phase) {
    case "intro":
      body = <Intro s={state} now={now} />;
      break;
    case "topic":
      body = <Topic s={state} />;
      break;
    case "tip":
    case "reveal":
      body = <Step s={state} now={now} live={players} />;
      break;
    case "standings":
      body = <Standings s={state} live={players} />;
      break;
    case "final":
      body = <Final s={state} now={now} />;
      break;
  }
  return (
    <div class={`dd-tv dd-tv--${state.phase}`} data-testid="dd-tv" data-phase={state.phase}>
      {body}
    </div>
  );
}

function Avatar({ p, cls = "", children }: { p: Pick<DdPlayerInfo, "avatar" | "color" | "name">; cls?: string; children?: ComponentChildren }) {
  return (
    <span class={`dd-av ${cls}`} style={{ "--c": playerColor(p.color) }} title={p.name}>
      <span aria-hidden="true">{avatarEmoji(p.avatar)}</span>
      {children}
    </span>
  );
}

function Intro({ s, now }: { s: S<"intro">; now: number }) {
  return (
    <div class="dd-page">
      <h1 class="dd-title">
        <span class="dd-title__up">▲</span> {t.title} <span class="dd-title__down">▼</span>
      </h1>
      <p class="dd-lead">{t.tv.introLead(s.total, s.steps)}</p>
      <div class="dd-cats">
        {s.categories.map((c) => (
          <span key={c}>{CATEGORY_LABELS[c]}</span>
        ))}
      </div>
      <ol class="dd-rules">
        {t.tv.introRules.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ol>
      <p class="dd-starts">
        {t.tv.startsIn} <b>{secondsLeft(s.endsAt, now)}</b>
      </p>
      <div class="dd-people">
        {s.players.map((p) => (
          <span key={p.id} class="dd-people__item">
            <Avatar p={p} />
            <small>{p.name}</small>
          </span>
        ))}
      </div>
    </div>
  );
}

function Topic({ s }: { s: S<"topic"> }) {
  return (
    <div class="dd-page dd-page--mid" key={s.round}>
      <p class="dd-topic__lead">
        {t.round(s.round, s.total)} · {t.tv.nextTopic}
      </p>
      <div class="dd-topic" data-testid="dd-topic">
        <span class="dd-topic__icon" aria-hidden="true">
          {s.topic.icon}
        </span>
        <h1 class="dd-title">{s.topic.title}</h1>
        <p class="dd-lead">{s.topic.question}</p>
        {s.topic.stand && <p class="dd-topic__stand">{s.topic.stand}</p>}
      </div>
      <div class="dd-means">
        <span class="dd-means__up">▲ {t.tv.upMeans(s.topic.up)}</span>
        <span class="dd-means__down">▼ {t.tv.downMeans(s.topic.down)}</span>
      </div>
    </div>
  );
}

/** Überschrift nach der Auflösung („Drüber! (höher) Alle richtig!“). */
function verdictOf(s: S<"reveal">): string {
  const text = t.tv.result(s.answer, s.topic[s.answer]);
  if (s.solo || s.results.length < 2) return text;
  const winners = s.results.filter((r) => r.correct).length;
  if (winners === s.results.length) return `${text} ${t.tv.allRight}`;
  return winners === 0 ? `${text} ${t.tv.allWrong}` : text;
}

function Step({ s, now, live }: { s: StepState; now: number; live: readonly Player[] }) {
  const { topic, known, next } = s;
  const secs = s.phase === "tip" ? secondsLeft(s.endsAt, now) : 0;
  const time = s.phase === "tip" ? 1 - progress(now, s.endsAt - s.durationMs, s.endsAt) : 0;
  const hurry = s.phase === "tip" && secs <= 5 ? "is-hurry" : "";
  let value: string | null = null;
  let pos = 0;
  let shaking = false;
  if (s.phase === "reveal" && now >= s.countAt) {
    const p = progress(now, s.countAt, s.resultAt);
    value = formatValue(countValue(p, known.value, s.next.value, topic.unit), topic.unit, decimalsOf(s.next.value));
    pos = liftPosition(p, known.value, s.next.value);
    shaking = p < RIDE_FROM;
  }
  const done = s.phase === "reveal" && now >= s.resultAt;
  const answer = s.phase === "reveal" && done ? s.answer : null;
  return (
    <>
      <header class="dd-head">
        <span class="dd-head__topic">
          {topic.icon} {topic.title}
        </span>
        <span class="dd-head__round">{t.round(s.round, s.total)}</span>
        <span class="dd-floors" role="img" aria-label={t.step(s.step, s.steps)}>
          {Array.from({ length: s.steps }, (_, i) => (
            <i key={i} class={i < s.step ? "is-past" : i === s.step ? "is-now" : ""} />
          ))}
        </span>
        <span class={`dd-clock ${s.phase === "tip" ? hurry : "is-idle"}`} role="timer" aria-label={t.tv.secondsLeft(secs)} data-testid="dd-clock">
          {s.phase === "tip" ? secs : ""}
        </span>
      </header>
      <h2 class={`dd-question ${answer ? `is-${answer}` : ""}`} data-testid="dd-question">
        {s.phase === "reveal" && done ? verdictOf(s) : topic.question}
      </h2>
      <div class="dd-stage">
        <section class="dd-floor">
          {/* key: neue Etage gleitet herein, sobald der Eintrag nachrückt */}
          <div class="dd-card dd-card--known" key={`${s.round}-${s.step}`} data-testid="dd-known">
            <small class="dd-card__tag">{t.tv.known}</small>
            <strong class={`dd-card__label ${known.label.length > 20 ? "is-long" : ""}`}>{known.label}</strong>
            <span class="dd-card__value" data-testid="dd-known-value">
              {formatValue(known.value, topic.unit)}
            </span>
            <small class="dd-card__note">{known.note ?? topic.stand ?? ""}</small>
          </div>
          <span class="dd-floor__line" aria-hidden="true" />
        </section>
        <section class="dd-shaft">
          <span class="dd-shaft__end dd-shaft__end--up">
            ▲ {t.dir.up} <small>{topic.up}</small>
          </span>
          <span class="dd-shaft__end dd-shaft__end--down">
            ▼ {t.dir.down} <small>{topic.down}</small>
          </span>
          <div class="dd-cabin" style={{ transform: `translateY(${(-pos * TRAVEL).toFixed(2)}rem)` }}>
            <span class="dd-cabin__rope" aria-hidden="true" />
            <div class={`dd-card dd-card--next ${shaking ? "is-shaking" : ""} ${answer ? `is-${answer}` : ""}`} key={`${s.round}-${s.step}`} data-testid="dd-next">
              <strong class={`dd-card__label ${next.label.length > 20 ? "is-long" : ""}`}>{next.label}</strong>
              <span class={`dd-card__value ${value === null ? "is-hidden" : ""}`} data-testid="dd-next-value">
                {value ?? t.hidden}
              </span>
              <small class="dd-card__note">{next.note ?? topic.stand ?? ""}</small>
            </div>
          </div>
        </section>
      </div>
      <div class="dd-timebar" aria-hidden="true">
        <span class={hurry} style={{ transform: `scaleX(${time})` }} />
      </div>
      <Strip s={s} done={done} live={live} />
    </>
  );
}

/** Alle Mitspielenden in fester Reihenfolge (nach Farbe, nicht nach Rang), damit beim Auflösen niemand springt. */
function Strip({ s, done, live }: { s: StepState; done: boolean; live: readonly Player[] }) {
  const tipped = new Set(s.phase === "tip" ? s.tipped : []);
  const results = new Map<string, DdResult>(s.phase === "reveal" ? s.results.map((r) => [r.playerId, r]) : []);
  const active = s.players.filter((p) => !p.left).sort((a, b) => a.color - b.color || (a.id < b.id ? -1 : 1));
  const resultText = (r: DdResult): string => {
    if (!done) return r.dir ? t.dir[r.dir] : t.tv.noTip;
    return `${r.points === 0 ? "0" : t.signed(r.points)}${r.streak > 1 ? ` ${t.streak(r.streak)}` : ""}`;
  };
  return (
    <footer class="dd-strip">
      {active.map((p) => {
        const r = results.get(p.id);
        const cls =
          done && r ? (r.correct ? "is-right" : "is-wrong") : tipped.has(p.id) || r?.dir ? "is-done" : isOffline(live, p.id) ? "is-off" : "is-waiting";
        return (
          <span key={p.id} class={`dd-strip__item ${cls}`} data-testid={`dd-player-${p.id}`}>
            <Avatar p={p} cls={cls}>
              {tipped.has(p.id) && <span class="dd-av__badge">✅</span>}
              {r?.dir && <span class={`dd-av__badge dd-av__badge--${r.dir}`}>{t.arrow[r.dir]}</span>}
              {r?.doubled && <span class="dd-av__double">{t.double}</span>}
            </Avatar>
            <small class="dd-strip__name">{p.name}</small>
            <b class="dd-strip__pts">{r && resultText(r)}</b>
          </span>
        );
      })}
      {s.phase === "tip" && (
        <span class="dd-strip__label" role="status">
          {t.tv.tipped(s.tipped.length, active.length)}
        </span>
      )}
    </footer>
  );
}

function Standings({ s, live }: { s: S<"standings">; live: readonly Player[] }) {
  return (
    <div class="dd-page">
      <h1 class="dd-title">{t.tv.standings}</h1>
      <p class="dd-sub">{t.tv.standingsAfter(s.round, s.total)}</p>
      <ol class="dd-list" data-testid="dd-standings">
        {s.players.map((p, i) => (
          <li
            key={p.id}
            class={`dd-row ${p.left ? "is-left" : ""} ${p.rank === 1 ? "is-first" : ""}`}
            style={{ "--c": playerColor(p.color), animationDelay: `${(s.players.length - i) * 0.08}s` }}
          >
            <span class="dd-row__rank">{t.rank(p.rank)}</span>
            <Avatar p={p} cls={isOffline(live, p.id) || p.left ? "is-off" : ""} />
            <span class="dd-row__name">
              {p.name}
              {p.left && <small> ({t.left})</small>}
            </span>
            {p.roundPoints !== 0 && <span class={`dd-row__gain ${p.roundPoints < 0 ? "is-loss" : ""}`}>{t.signed(p.roundPoints)}</span>}
            <span class="dd-row__score">{t.score(p.score)}</span>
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
  const order = [top[1], top[0], top[2]].filter((p): p is DdPlayerInfo => p !== undefined);
  const rest = s.players.slice(3);
  return (
    <div class="dd-page" data-testid="dd-final">
      <h1 class="dd-title">{s.solo ? t.tv.finalSolo : t.tv.final}</h1>
      <div class="dd-podium">
        {order.map((p) => (
          <div key={p.id} class={`dd-step r${Math.min(p.rank, 3)} ${p.left ? "is-left" : ""}`} style={{ "--c": playerColor(p.color) }}>
            <Avatar p={p} />
            <span class="dd-step__name">{p.name}</span>
            <span class="dd-step__score">{t.points(p.score)}</span>
            <span class="dd-step__stats">{t.tv.stats(p.correct, p.bestStreak)}</span>
            <span class="dd-step__block">{p.rank}</span>
          </div>
        ))}
      </div>
      {rest.length > 0 && (
        <div class="dd-rest">
          {rest.map((p) => (
            <span key={p.id} class="dd-chip" style={{ "--c": playerColor(p.color) }}>
              <span>{t.rank(p.rank)}</span>
              <Avatar p={p} cls="dd-av--mini" />
              <span class="dd-chip__name">{p.name}</span>
              <span class="dd-chip__pts">{t.score(p.score)}</span>
            </span>
          ))}
        </div>
      )}
      <div class="dd-finalbar" role="progressbar" aria-label={t.tv.finalProgress} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(share * 100)}>
        <span style={{ transform: `scaleX(${share})` }} />
      </div>
    </div>
  );
}

export default preactTvView<DdTvState>(DrueberDrunterTv);
