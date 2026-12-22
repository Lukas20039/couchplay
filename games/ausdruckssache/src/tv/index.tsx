// TV-View „Ausdruckssache“ (1920×1080, 1rem = 1/60 der Höhe laut tv-web): eine kleine Theaterbühne.
// Links die Hauptbühne (Darsteller im Rampenlicht bzw. das Zeichenblatt), rechts Zeit, erratene Begriffe und
// je Team bzw. Person eine Bühne, deren Vorhang sich mit den Punkten öffnet.
// Nur Darstellung des empfangenen Zustands – der laufende Begriff kommt hier nie an.
import { preactTvView, type TvComponentProps } from "@couchplay/game-sdk/preact";
import { useEffect, useRef } from "preact/hooks";
import { KIND_ICONS, KIND_LABELS, LEVEL_LABELS, STATUS_ICONS, t, TEAM_NAMES } from "../i18n/de.js";
import { curtainOpen, type AsPlayerInfo, type AsTvState, type Change, type Person, type SideInfo, type Stroke } from "../shared.js";
import { fitCanvas, SheetRenderer } from "../ui/canvas.js";
import { avatarEmoji, ensureStyles, playerColor, secondsLeft, teamColor, useServerNow } from "../ui/common.js";
import { TV_CSS } from "./styles.js";

type S<P extends AsTvState["phase"]> = Extract<AsTvState, { phase: P }>;
type TurnState = S<"choose"> | S<"ready"> | S<"play"> | S<"summary">;

function AusdruckssacheTv({ state, api }: TvComponentProps<AsTvState>) {
  ensureStyles("as-tv-css", TV_CSS);
  const now = useServerNow(api.serverNow, state !== null && state.phase !== "final" && state.phase !== "summary");
  if (!state) return <div class="as-tv" />;
  let body;
  switch (state.phase) {
    case "intro":
      body = <Intro s={state} now={now} />;
      break;
    case "choose":
    case "ready":
      body = <Announce s={state} now={now} />;
      break;
    case "play":
      body = <Play s={state} now={now} />;
      break;
    case "summary":
      body = <Summary s={state} />;
      break;
    case "final":
      body = <Final s={state} />;
      break;
  }
  return (
    <div class={`as-tv as-tv--${state.phase}`} data-testid="as-tv" data-phase={state.phase} data-mode={state.mode}>
      {body}
    </div>
  );
}

const playerOf = (s: AsTvState, id: string): AsPlayerInfo => s.players.find((p) => p.id === id)!;
const sideColor = (s: AsTvState, side: SideInfo): string => (side.team === null ? playerColor(playerOf(s, side.id).color) : teamColor(side.team));
const sideName = (s: AsTvState, side: SideInfo): string => (side.team === null ? playerOf(s, side.id).name : TEAM_NAMES[side.team]);
const sideById = (s: TurnState): SideInfo => s.sides.find((x) => x.id === s.sideId)!;

function Avatar({ p, cls = "" }: { p: Person; cls?: string }) {
  return (
    <span class={`as-avatar ${cls}`} style={{ "--c": playerColor(p.color) }} aria-hidden="true">
      {avatarEmoji(p.avatar)}
    </span>
  );
}

/** Zwei Vorhanghälften; `open` 0…1 schiebt sie zur Seite. */
function Curtain({ open }: { open: number }) {
  const transform = `scaleX(${(1 - 0.86 * Math.min(1, Math.max(0, open))).toFixed(3)})`;
  return (
    <>
      <span class="as-curtain as-curtain--l" style={{ transform }} />
      <span class="as-curtain as-curtain--r" style={{ transform }} />
      <span class="as-valance" />
    </>
  );
}

// ------------------------------------------------------------------ Intro

function Cast({ s, ids }: { s: AsTvState; ids: string[] }) {
  return (
    <>
      {ids.map((id) => {
        const p = playerOf(s, id);
        return (
          <li key={id} class={p.left ? "is-left" : ""}>
            <Avatar p={p} />
            <span>{p.name}</span>
          </li>
        );
      })}
    </>
  );
}

function Intro({ s, now }: { s: S<"intro">; now: number }) {
  const teams = s.mode === "teams";
  return (
    <div class="as-center">
      <h1 class="as-title">{t.title}</h1>
      <p class="as-sub">{teams ? t.tv.introTeams : t.tv.introSolo}</p>
      {teams ? (
        <div class="as-teams" data-testid="as-teams">
          {s.sides.map((side) => (
            <section key={side.id} class="as-team" style={{ "--c": sideColor(s, side) }} data-testid={`as-team-${side.team}`}>
              <h2>{sideName(s, side)}</h2>
              <ul>
                <Cast s={s} ids={side.members} />
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <ul class="as-cast" data-testid="as-cast">
          <Cast s={s} ids={s.players.map((p) => p.id)} />
        </ul>
      )}
      <ol class="as-rules">
        {[...t.tv.introRules, !teams && s.total <= s.players.length ? t.tv.introOneRound : t.tv.introFinale].map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ol>
      <p class="as-starts">
        {t.tv.startsIn} <b>{secondsLeft(s.endsAt, now)}</b>
      </p>
    </div>
  );
}

// ------------------------------------------------------------------ Ansage vor dem Auftritt

const changeText = (c: Change): string => (c.type === "solo" ? t.tv.toSolo : t.tv.moved(c.name, TEAM_NAMES[c.team]));

function Announce({ s, now }: { s: S<"choose"> | S<"ready">; now: number }) {
  const side = sideById(s);
  const ready = s.phase === "ready";
  return (
    <div class="as-announce">
      <TopLine s={s} />
      {s.phase === "choose" && s.change && (
        <p class="as-change" role="status" data-testid="as-change">
          {changeText(s.change)}
        </p>
      )}
      <div class="as-bigstage" style={{ "--c": sideColor(s, side) }}>
        <div class="as-bigstage__inner">
          <span class="as-spot" />
          <Avatar p={s.performer} cls="as-avatar--xl" />
        </div>
        <Curtain open={ready ? 1 : 0.4} />
      </div>
      <h1 class="as-headline" data-testid="as-performer">
        {ready ? t.tv.ready(s.performer.name) : t.tv.choosing(s.performer.name)}
      </h1>
      <p class="as-kindline">
        <KindBadge s={s} />
        <span>{t.tv.kindRule[s.kind]}</span>
      </p>
      <p class="as-hintline">
        {ready ? t.tv.levelInfo(LEVEL_LABELS[s.level], s.level * s.factor) : t.tv.choosingSub}
        {" · "}
        {side.team === null ? t.tv.whoGuessesSolo : t.tv.whoGuessesTeam(TEAM_NAMES[side.team])}
        {s.phase === "ready" && s.watchdog && ` · ${t.tv.watchdog(s.watchdog.name)}`}
      </p>
      <span class="as-count">{secondsLeft(s.endsAt, now)}</span>
    </div>
  );
}

function TopLine({ s }: { s: TurnState }) {
  const notes = [...(s.factor > 1 ? [t.finale, t.double] : []), ...(s.bonusSeconds > 0 ? [t.tv.bonus(s.bonusSeconds)] : [])];
  return (
    <div class="as-topline">
      <span>{t.turn(s.turn, s.total)}</span>
      {notes.length > 0 && (
        <strong class="as-finale" data-testid="as-finale">
          ★ {notes.join(" · ")}
        </strong>
      )}
    </div>
  );
}

function KindBadge({ s }: { s: TurnState }) {
  return (
    <span class="as-kind" data-testid="as-kind" data-kind={s.kind}>
      <span aria-hidden="true">{KIND_ICONS[s.kind]}</span> {KIND_LABELS[s.kind]}
    </span>
  );
}

// ------------------------------------------------------------------ Auftritt

function Play({ s, now }: { s: S<"play">; now: number }) {
  const side = sideById(s);
  const secs = secondsLeft(s.endsAt, now);
  const hurry = secs <= 10 ? "is-hurry" : "";
  const behind = Math.max(...s.sides.map((x) => x.score)) - side.score;
  return (
    <div class="as-play">
      <div class="as-main">
        {s.kind === "draw" ? (
          <Sheet strokes={s.strokes} rev={s.rev} />
        ) : (
          <div class="as-mainstage" style={{ "--c": sideColor(s, side) }}>
            <div class="as-bigstage__inner">
              <span class="as-spot" />
              <span class="as-mainstage__icon" aria-hidden="true">
                {KIND_ICONS[s.kind]}
              </span>
              <Avatar p={s.performer} cls="as-avatar--xxl" />
              <strong>{s.performer.name}</strong>
            </div>
            <Curtain open={1} />
          </div>
        )}
      </div>
      <aside class="as-side">
        <TopLine s={s} />
        <div class="as-who">
          <Avatar p={s.performer} />
          <span class="as-who__name" data-testid="as-performer">
            {s.performer.name}
          </span>
          <KindBadge s={s} />
          <span class={`as-secs ${hurry}`} data-testid="as-clock">
            {secs}
          </span>
        </div>
        <div class="as-bar">
          <span class={hurry} style={{ transform: `scaleX(${Math.min(1, Math.max(0, s.endsAt - now) / s.durationMs)})` }} />
        </div>
        <p class="as-meta">
          {t.tv.levelInfo(LEVEL_LABELS[s.level], s.level * s.factor)} · {t.tv.skipsLeft(s.skipsLeft)}
        </p>
        {s.watchdog && <p class="as-meta">👀 {t.tv.watchdog(s.watchdog.name)}</p>}
        {s.finale && s.mode === "teams" && behind > 0 && (
          <p class="as-meta as-meta--strong" data-testid="as-behind">
            {t.tv.behind(behind)}
          </p>
        )}
        {s.violations > 0 && (
          <p key={s.violations} class="as-violation" role="status" data-testid="as-violation">
            🚫 {t.tv.violation}
          </p>
        )}
        <div class="as-solved" data-testid="as-solved">
          <h2>
            {t.tv.solved} <b>{s.solved.length}</b>
          </h2>
          {s.solved.length === 0 ? (
            <p>{t.tv.solvedNone}</p>
          ) : (
            <ul>
              {s.solved.map((x) => (
                <li key={x.n}>
                  {x.word}
                  {x.by && <small style={{ "--c": playerColor(x.by.color) }}>{x.by.name}</small>}
                </li>
              ))}
            </ul>
          )}
        </div>
        <Stages s={s} active={s.sideId} />
      </aside>
    </div>
  );
}

/** Weißes Zeichenblatt; zeichnet bei jedem Update nur die neuen Punkte nach. */
function Sheet({ strokes, rev }: { strokes: Stroke[]; rev: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const renderer = useRef(new SheetRenderer());
  const latest = useRef({ strokes, rev });
  latest.current = { strokes, rev };
  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    fitCanvas(c, c.clientWidth || 1);
    const onResize = (): void => {
      fitCanvas(c, c.clientWidth || 1);
      renderer.current.render(c, latest.current.strokes, latest.current.rev);
    };
    addEventListener("resize", onResize);
    return () => removeEventListener("resize", onResize);
  }, []);
  useEffect(() => {
    renderer.current.render(canvas.current, strokes, rev);
  }, [strokes, rev]);
  return (
    <div class="as-sheet">
      <canvas ref={canvas} class="as-canvas" aria-label={t.tv.drawingLabel} data-testid="as-canvas" />
    </div>
  );
}

/** Bühnenbild einer Seite: Ihre Leute stehen hinter dem Vorhang. */
function StageBox({ s, side, open }: { s: AsTvState; side: SideInfo; open: number }) {
  return (
    <div class="as-stage__box">
      <div class="as-stage__cast">
        {side.members.map((id) => (
          <Avatar key={id} p={playerOf(s, id)} cls={playerOf(s, id).left ? "is-left" : ""} />
        ))}
      </div>
      <Curtain open={open} />
    </div>
  );
}

/** Punktestand als Fortschrittsbild: je Seite eine kleine Bühne, deren Vorhang aufgeht. */
function Stages({ s, active, big }: { s: AsTvState; active: string; big?: boolean }) {
  const solo = s.mode === "solo";
  return (
    <ul class={`as-stages ${solo ? "as-stages--solo" : ""} ${big ? "is-big" : ""} ${s.sides.length > 4 ? "is-many" : ""}`} data-testid="as-stages">
      {s.sides.map((side) => (
        <li key={side.id} class={`as-stage ${side.id === active ? "is-active" : ""}`} style={{ "--c": sideColor(s, side) }} data-testid={`as-stage-${side.id}`}>
          <StageBox s={s} side={side} open={curtainOpen(side.score, s.goal)} />
          <div class="as-stage__foot">
            <span class="as-stage__name">{sideName(s, side)}</span>
            {side.gained > 0 && <span class="as-stage__gain">{t.gain(side.gained)}</span>}
            <b data-testid={`as-score-${side.id}`}>{side.score}</b>
          </div>
        </li>
      ))}
    </ul>
  );
}

// ------------------------------------------------------------------ Zusammenfassung und Finale

function Summary({ s }: { s: S<"summary"> }) {
  const n = s.entries.filter((e) => e.status === "ok").length;
  return (
    <div class="as-center as-summary">
      <TopLine s={s} />
      <h1 class="as-headline">{s.reason === "left" ? t.tv.performerLeft(s.performer.name) : t.tv.summary(s.performer.name, n)}</h1>
      <ul class={`as-entries ${s.entries.length > 14 ? "is-dense" : ""}`} data-testid="as-entries">
        {s.entries.map((e) => (
          <li key={e.n} class={`is-${e.status}`}>
            <span aria-hidden="true">{STATUS_ICONS[e.status]}</span>
            <b>{e.word}</b>
            {e.by && <small>{t.tv.guessedBy(e.by.name)}</small>}
            {e.points > 0 && <em>{t.gain(e.points)}</em>}
          </li>
        ))}
      </ul>
      <Stages s={s} active={s.sideId} big />
    </div>
  );
}

function Final({ s }: { s: S<"final"> }) {
  const winners = s.sides.filter((x) => x.rank === 1);
  const first = winners[0]!;
  const headline = winners.length > 1 ? t.tv.tie : t.tv.winner(sideName(s, first));
  return (
    <div class="as-center" data-testid="as-final">
      <p class="as-sub">{t.tv.final} 👏</p>
      <h1 class="as-title" data-testid="as-winner">
        {headline}
      </h1>
      <ol class={`as-finals ${s.mode === "teams" ? "as-finals--teams" : ""} ${s.sides.length > 4 ? "is-many" : ""}`}>
        {s.sides.map((side) => (
          <li key={side.id} class={`as-final ${side.rank === 1 ? "is-winner" : ""}`} style={{ "--c": sideColor(s, side) }}>
            <StageBox s={s} side={side} open={side.rank === 1 ? 1 : curtainOpen(side.score, s.goal)} />
            <div class="as-final__foot">
              <small>{t.tv.place(side.rank)}</small>
              <strong>{sideName(s, side)}</strong>
              {side.team !== null && <span class="as-final__names">{side.members.map((id) => playerOf(s, id).name).join(", ")}</span>}
              <b>{t.points(side.score)}</b>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default preactTvView<AsTvState>(AusdruckssacheTv);
