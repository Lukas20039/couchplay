// TV-View „Einer bleibt übrig“ (1920×1080, 1rem = 1/60 der Höhe laut tv-web).
// Links der Sesselkreis: in der Mitte Uhr, Name und Sprechblase, außen je Person ein Sessel mit Leben und Joker-Marke.
// Wer ausscheidet, verliert den Sessel (er kippt weg), die Person bleibt blass stehen. Rechts alle genannten Antworten,
// neueste zuerst. Nur Darstellung des empfangenen Zustands – keine Spielregeln.
import { preactTvView, type TvComponentProps } from "@couchplay/game-sdk/preact";
import type { Player } from "@couchplay/protocol";
import { AWARDS, GROUP_LABELS, joinNames, t } from "../i18n/de.js";
import { POINTS } from "../constants.js";
import type { EbCategory, EbEvent, EbNamed, EbPlayerInfo, EbTvState } from "../shared.js";
import { avatarEmoji, ensureStyles, playerColor, progress, secondsLeft, useServerNow } from "../ui/common.js";
import { TV_CSS } from "./styles.js";

type S<P extends EbTvState["phase"]> = Extract<EbTvState, { phase: P }>;
type PlayState = Extract<EbTvState, { named: EbNamed[] }>;

const HURRY_SECONDS = 5;

/** Live-Verbindungsstatus aus der Spielerliste des Raums. */
const isOffline = (live: readonly Player[], id: string): boolean => live.find((p) => p.id === id)?.connected === false;

/** Mittelpunkte der Sessel relativ zur Kreismitte (rem), im Uhrzeigersinn ab oben; oben/unten etwas gestreckt. */
export function seatPositions(n: number): Array<{ x: number; y: number }> {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 2 * Math.PI - Math.PI / 2;
    const sin = Math.sin(a);
    return { x: 26.5 * Math.cos(a), y: Math.sign(sin) * 16.5 * Math.pow(Math.abs(sin), 0.3) };
  }).map(({ x, y }) => ({ x: Math.round(x * 100) / 100, y: Math.abs(y) < 0.5 ? 0 : Math.round(y * 100) / 100 }));
}

/** Darstellung der Antwortliste: je mehr Antworten, desto mehr Spalten; ältere fallen am Ende raus. */
export function listLayout(count: number): { cols: 1 | 2 | 3; shown: number } {
  if (count <= 11) return { cols: 1, shown: count };
  if (count <= 26) return { cols: 2, shown: count };
  return { cols: 3, shown: Math.min(count, 51) };
}

function EinerBleibtTv({ state, api, players }: TvComponentProps<EbTvState>) {
  ensureStyles("eb-tv-css", TV_CSS);
  // Beim Phasenwechsel sofort die aktuelle Zeit, nicht die des letzten Ticks.
  const now = Math.max(useServerNow(api.serverNow, state !== null && state.phase !== "roundEnd" && state.phase !== "beat"), api.serverNow());
  if (!state) return <div class="eb-tv" />;
  let body;
  switch (state.phase) {
    case "intro":
      body = <Intro s={state} now={now} />;
      break;
    case "category":
      body = <CategoryCard key={`c${state.round}`} s={state} />;
      break;
    case "turn":
    case "beat":
      body = <Play key={`p${state.round}`} s={state} now={now} live={players} />;
      break;
    case "roundEnd":
      body = <RoundEnd key={`r${state.round}`} s={state} />;
      break;
    case "final":
      body = <Final s={state} now={now} />;
      break;
  }
  return (
    <div class={`eb-tv eb-tv--${state.phase}`} data-testid="eb-tv" data-phase={state.phase}>
      {body}
    </div>
  );
}

function Avatar({ p, cls = "" }: { p: Pick<EbPlayerInfo, "avatar" | "color" | "name">; cls?: string }) {
  return (
    <span class={`eb-av ${cls}`} style={{ "--c": playerColor(p.color) }} title={p.name}>
      <span aria-hidden="true">{avatarEmoji(p.avatar)}</span>
    </span>
  );
}

/** Sessel aus CSS-Formen in Spielerfarbe. */
function Chair({ color, cls = "" }: { color: number; cls?: string }) {
  return (
    <span class={`eb-chair ${cls}`} style={{ "--c": playerColor(color) }} aria-hidden="true">
      <span class="eb-chair__back" />
      <span class="eb-chair__leg eb-chair__leg--l" />
      <span class="eb-chair__leg eb-chair__leg--r" />
      <span class="eb-chair__seat" />
    </span>
  );
}

function Hearts({ lives, max }: { lives: number; max: number }) {
  return (
    <span class="eb-hearts" role="img" aria-label={t.lives(lives)}>
      {Array.from({ length: max }, (_, i) => (
        <span key={i} class={i < lives ? "" : "is-lost"}>
          ♥
        </span>
      ))}
    </span>
  );
}

function Intro({ s, now }: { s: S<"intro">; now: number }) {
  return (
    <div class="eb-intro">
      <h1 class="eb-title">{t.title}</h1>
      <p class="eb-lead">{t.tv.introLead(s.total)}</p>
      <div class="eb-groups">
        {s.groups.map((g) => (
          <span key={g}>{GROUP_LABELS[g]}</span>
        ))}
      </div>
      <ol class="eb-rules">
        {t.tv.introRules(s.turnSeconds, s.maxLives).map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ol>
      <div class="eb-row-of-chairs">
        {s.players.map((p) => (
          <span key={p.id} class="eb-sitter">
            <Chair color={p.color} />
            <Avatar p={p} />
            <small>{p.name}</small>
          </span>
        ))}
      </div>
      <p class="eb-starts">
        {t.tv.startsIn} <b>{secondsLeft(s.endsAt, now)}</b>
      </p>
    </div>
  );
}

function CategoryCard({ s }: { s: S<"category"> }) {
  const starter = s.players.find((p) => p.id === s.starter);
  return (
    <div class="eb-cat">
      <p class="eb-cat__round">{t.round(s.round, s.total)}</p>
      <p class="eb-chip eb-cat__group">{GROUP_LABELS[s.category.group]}</p>
      <h1 class="eb-cat__title" data-testid="eb-category">
        {s.category.title}
      </h1>
      {s.category.hint && <p class="eb-cat__hint">{s.category.hint}</p>}
      {starter && (
        <p class="eb-cat__starter" data-testid="eb-starter">
          <Avatar p={starter} /> {t.tv.starts(starter.name)}
        </p>
      )}
    </div>
  );
}

function Head({ category, round, total, remaining }: { category: EbCategory; round: number; total: number; remaining: number }) {
  return (
    <header class="eb-head">
      <div class="eb-head__main">
        <p class="eb-head__meta">
          <span class="eb-chip">{GROUP_LABELS[category.group]}</span>
          <span>{t.round(round, total)}</span>
          {category.hint && <span>{category.hint}</span>}
        </p>
        <h1 class={`eb-head__title ${category.title.length > 40 ? "is-long" : ""}`} data-testid="eb-category">
          {category.title}
        </h1>
      </div>
      <span class="eb-open" data-testid="eb-remaining">
        {t.tv.remaining(remaining)}
      </span>
    </header>
  );
}

const RING_R = 46;
const RING_LEN = 2 * Math.PI * RING_R;

function Play({ s, now, live }: { s: PlayState; now: number; live: readonly Player[] }) {
  const byId = new Map(s.players.map((p) => [p.id, p]));
  const current = byId.get(s.current);
  const next = s.next === null ? undefined : byId.get(s.next);
  const passer = s.passedBy === null ? undefined : byId.get(s.passedBy);
  const running = s.phase === "turn";
  const secs = secondsLeft(s.endsAt, now);
  const hurry = running && secs <= HURRY_SECONDS;
  const share = running && s.durationMs > 0 ? Math.min(1, Math.max(0, (s.endsAt - now) / s.durationMs)) : 0;
  const seats = seatPositions(s.players.length);
  return (
    <>
      <Head category={s.category} round={s.round} total={s.total} remaining={s.remaining} />
      <div class="eb-main">
        <section class="eb-circle" data-testid="eb-circle">
          <div class={`eb-clock ${hurry ? "is-hurry" : ""} ${running ? "" : "is-idle"}`} style={{ "--c": current ? playerColor(current.color) : undefined }}>
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <circle class="eb-clock__track" cx="50" cy="50" r={RING_R} />
              <circle key={s.endsAt} class="eb-clock__ring" cx="50" cy="50" r={RING_R} stroke-dasharray={RING_LEN} stroke-dashoffset={RING_LEN * (1 - share)} />
            </svg>
            {running && current && (
              <div class={`eb-clock__text ${s.event ? "has-bubble" : ""}`}>
                <span class="eb-clock__name" data-testid="eb-current">
                  {current.name}
                </span>
                <span class="eb-clock__secs" role="timer" aria-label={t.tv.secondsLeft(secs)} data-testid="eb-seconds">
                  {secs}
                </span>
                {!s.event && <small>{passer ? t.tv.passedBy(passer.name) : t.tv.turn}</small>}
              </div>
            )}
          </div>
          {s.event && <Bubble key={s.event.seq} e={s.event} byId={byId} beat={!running} />}
          {s.players.map((p, i) => (
            <Seat
              key={p.id}
              p={p}
              pos={seats[i]!}
              maxLives={s.maxLives}
              active={p.id === s.current && !p.out}
              next={p.id === s.next && !running}
              off={isOffline(live, p.id)}
              shake={!running && p.id === s.current && (s.event?.kind === "timeout" || s.event?.kind === "giveup")}
            />
          ))}
        </section>
        <NamedList named={s.named} byId={byId} next={next} />
      </div>
    </>
  );
}

function Seat({ p, pos, maxLives, active, next, off, shake }: { p: EbPlayerInfo; pos: { x: number; y: number }; maxLives: number; active: boolean; next: boolean; off: boolean; shake: boolean }) {
  const cls = [active && "is-active", next && "is-next", p.out && "is-out", p.left && "is-left", off && "is-off", shake && "is-shaking"].filter(Boolean).join(" ");
  return (
    <div
      class={`eb-seat ${cls}`}
      style={{ left: `calc(50% + ${pos.x}rem)`, top: `calc(50% + ${pos.y}rem)`, "--c": playerColor(p.color) }}
      data-testid={`eb-seat-${p.id}`}
      data-out={p.out ? "1" : "0"}
      data-lives={p.lives}
    >
      <span class="eb-seat__stage">
        <span class="eb-seat__floor" />
        <Chair color={p.color} />
        <Avatar p={p} />
        {p.joker && !p.out && (
          <span class="eb-seat__joker" title={t.tv.jokerTitle}>
            J
          </span>
        )}
      </span>
      <span class="eb-seat__name">{p.name}</span>
      {p.left ? <small class="eb-seat__left">{t.left}</small> : <Hearts lives={p.lives} max={maxLives} />}
    </div>
  );
}

function Bubble({ e, byId, beat }: { e: EbEvent; byId: Map<string, EbPlayerInfo>; beat: boolean }) {
  const name = byId.get(e.playerId)?.name ?? "";
  let big = "";
  let small = "";
  let tone: "good" | "bad" | "warn" | "info" = "bad";
  switch (e.kind) {
    case "ok":
      tone = "good";
      big = e.text;
      small = e.counter ? t.tv.counter(POINTS.counter) : t.tv.ok;
      break;
    case "dup":
    case "unknown":
    case "unclear":
      tone = "warn";
      big = e.text;
      small = t.tv[e.kind];
      break;
    case "timeout":
    case "giveup":
      big = t.tv[e.kind];
      small = e.out ? t.tv.out : t.tv.lifeLost;
      break;
    case "pass":
      tone = "info";
      big = name;
      small = t.tv.pass(byId.get(e.to ?? "")?.name ?? "");
      break;
    case "left":
      tone = "info";
      big = name;
      small = t.tv.leftEvent;
      break;
  }
  return (
    <div class={`eb-bubble is-${tone} ${beat ? "is-beat" : ""} ${big.length > 24 ? "is-long" : ""}`} role="status" data-testid="eb-event" data-kind={e.kind}>
      <b>{big}</b>
      <span>{small}</span>
    </div>
  );
}

function NamedList({ named, byId, next }: { named: EbNamed[]; byId: Map<string, EbPlayerInfo>; next: EbPlayerInfo | undefined }) {
  const { cols, shown } = listLayout(named.length);
  const list = named.slice(named.length - shown).reverse();
  const hidden = named.length - shown;
  return (
    <aside class="eb-named">
      <h2>{t.tv.named(named.length)}</h2>
      {named.length === 0 && <p class="eb-named__empty">{t.tv.namedEmpty}</p>}
      <ul class={`eb-named__list c${cols}`} data-testid="eb-named">
        {list.map((n) => (
          <li key={n.text} style={{ "--c": playerColor(byId.get(n.by)?.color ?? 0) }}>
            <span>{n.text}</span>
          </li>
        ))}
      </ul>
      {hidden > 0 && <p class="eb-named__more">{t.tv.moreNamed(hidden)}</p>}
      {next && (
        <p class="eb-named__next" data-testid="eb-next">
          {t.tv.next(next.name)}
        </p>
      )}
    </aside>
  );
}

function RoundEnd({ s }: { s: S<"roundEnd"> }) {
  const byId = new Map(s.players.map((p) => [p.id, p]));
  const rows = s.players.filter((p) => p.roundPlace > 0).sort((a, b) => a.roundPlace - b.roundPlace || b.score - a.score);
  const more = s.missedCount - s.missed.length;
  return (
    <div class="eb-end" data-testid="eb-roundend">
      <h1 class="eb-title eb-title--mid">
        {s.winners.length > 0 ? t.tv.survived(joinNames(s.winners.map((id) => byId.get(id)?.name ?? "")), s.winners.length) : t.tv.nobody}
      </h1>
      <p class="eb-end__sub">
        {s.category.title} · {s.reason === "complete" ? t.tv.complete : t.tv.namedCount(s.namedCount)}
      </p>
      <div class="eb-end__cols">
        <ol class={`eb-list ${rows.length > 6 ? "is-dense" : ""}`}>
          {rows.map((p, i) => (
            <li key={p.id} class={`eb-row ${s.winners.includes(p.id) ? "is-first" : ""} ${p.left ? "is-left" : ""}`} style={{ "--c": playerColor(p.color), animationDelay: `${i * 90}ms` }}>
              <span class="eb-row__rank">{t.rank(p.roundPlace)}</span>
              <Avatar p={p} />
              <span class="eb-row__name">
                {p.name}
                {p.left && <small> ({t.left})</small>}
              </span>
              <span class="eb-row__gain">{t.plus(p.roundPoints)}</span>
              <span class="eb-row__score">{p.score}</span>
            </li>
          ))}
        </ol>
        {s.missed.length > 0 && (
          <aside class="eb-missed" data-testid="eb-missed">
            <h2>{t.tv.missed}</h2>
            <ul>
              {s.missed.map((m, i) => (
                <li key={m} style={{ animationDelay: `${400 + i * 90}ms` }}>
                  {m}
                </li>
              ))}
            </ul>
            {more > 0 && <p>{t.tv.moreMissed(more)}</p>}
          </aside>
        )}
      </div>
    </div>
  );
}

function Final({ s, now }: { s: S<"final">; now: number }) {
  const share = progress(now, s.endsAt - s.durationMs, s.endsAt);
  const sorted = [...s.players].sort((a, b) => a.rank - b.rank);
  const top = sorted.slice(0, 3);
  // Klassische Podest-Anordnung: 2 – 1 – 3
  const order = [top[1], top[0], top[2]].filter((p): p is EbPlayerInfo => p !== undefined);
  const rest = sorted.slice(3);
  const byId = new Map(s.players.map((p) => [p.id, p]));
  return (
    <div class="eb-final" data-testid="eb-final">
      <h1 class="eb-title eb-title--mid">{t.tv.final}</h1>
      <div class="eb-podium">
        {order.map((p) => (
          <div key={p.id} class={`eb-step r${Math.min(p.rank, 3)} ${p.left ? "is-left" : ""}`} style={{ "--c": playerColor(p.color) }}>
            <span class="eb-step__sitter">
              <Chair color={p.color} />
              <Avatar p={p} />
            </span>
            <span class="eb-step__name">{p.name}</span>
            <span class="eb-step__score">{t.points(p.score)}</span>
            <span class="eb-step__block">{p.rank}</span>
          </div>
        ))}
      </div>
      {rest.length > 0 && (
        <div class="eb-rest">
          {rest.map((p) => (
            <span key={p.id} class="eb-pill" style={{ "--c": playerColor(p.color) }}>
              <span>{t.rank(p.rank)}</span>
              <Avatar p={p} />
              <span class="eb-pill__name">{p.name}</span>
              <span class="eb-pill__pts">{t.points(p.score)}</span>
            </span>
          ))}
        </div>
      )}
      {s.awards.length > 0 && (
        <div class="eb-awards" data-testid="eb-awards">
          {s.awards.map((a, i) => {
            const info = AWARDS[a.kind];
            return (
              <div key={a.kind} class="eb-award" style={{ animationDelay: `${900 + i * 300}ms` }}>
                <span class="eb-award__icon" aria-hidden="true">
                  {info.icon}
                </span>
                <span class="eb-award__text">
                  <b>{info.title}</b>
                  <span class="eb-award__who">{joinNames(a.playerIds.map((id) => byId.get(id)?.name ?? ""))}</span>
                  <small>{info.detail(a.count)}</small>
                </span>
              </div>
            );
          })}
        </div>
      )}
      <div class="eb-finalbar" role="progressbar" aria-label={t.tv.finalProgress} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(share * 100)}>
        <span style={{ transform: `scaleX(${share})` }} />
      </div>
    </div>
  );
}

export default preactTvView<EbTvState>(EinerBleibtTv);
