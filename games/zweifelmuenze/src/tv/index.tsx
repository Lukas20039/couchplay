// TV-View „Zweifelmünze“ (1920×1080, 1rem = 1/60 der Höhe laut tv-web).
// Zweifeln, Aufdecken und Ergebnis teilen sich denselben Tisch: links die verdeckte Person, rechts die offenen Antworten.
// Nur Darstellung des empfangenen Zustands, keine Spielregeln.
import { preactTvView, type TvComponentProps } from "@couchplay/game-sdk/preact";
import type { Player } from "@couchplay/protocol";
import type { ComponentChildren } from "preact";
import { AWARDS, CATEGORY_LABELS, CLAIM_LABELS, joinNames, t } from "../i18n/de.js";
import { TIMING, type ZmAnswer, type ZmOutcome, type ZmPlayerInfo, type ZmTvState } from "../shared.js";
import { avatarEmoji, easeOut, ensureStyles, playerColor, progress, secondsLeft, useServerNow } from "../ui/common.js";
import { TV_CSS } from "./styles.js";

type S<P extends ZmTvState["phase"]> = Extract<ZmTvState, { phase: P }>;

const isOffline = (live: readonly Player[], id: string): boolean => live.find((p) => p.id === id)?.connected === false;

/** Platz unter dem Lichtkegel: läuft schnell los, bremst ab und bleibt auf `target` stehen. */
export function spinIndex(elapsed: number, count: number, target: number): number {
  const steps = count * Math.max(2, Math.ceil(12 / count)) + target;
  return Math.min(steps, Math.floor(easeOut(progress(elapsed, 0, TIMING.drawSpinMs)) * (steps + 1))) % count;
}

function ZweifelTv({ state, api, players }: TvComponentProps<ZmTvState>) {
  ensureStyles("zm-tv-css", TV_CSS);
  const drawing = state?.phase === "draw";
  const ticking = state !== null && state.phase !== "flip" && state.phase !== "result";
  const now = Math.max(useServerNow(api.serverNow, ticking, drawing ? 60 : 250), api.serverNow());
  if (!state) return <div class="zm-tv" />;
  let body;
  switch (state.phase) {
    case "intro":
      body = <Intro s={state} now={now} />;
      break;
    case "answer":
      body = <Answer s={state} now={now} live={players} />;
      break;
    case "pick":
      body = <Pick s={state} now={now} />;
      break;
    case "draw":
      body = <Draw s={state} now={now} />;
      break;
    case "doubt":
    case "flip":
    case "result":
      body = <Table s={state} now={now} live={players} />;
      break;
    case "final":
      body = <Final s={state} now={now} />;
      break;
  }
  return (
    <div class={`zm-tv zm-tv--${state.phase}`} data-testid="zm-tv" data-phase={state.phase}>
      {body}
    </div>
  );
}

function Avatar({ p, cls = "" }: { p: Pick<ZmPlayerInfo, "avatar" | "color" | "name">; cls?: string }) {
  return (
    <span class={`zm-av ${cls}`} style={{ "--c": playerColor(p.color) }} title={p.name}>
      <span aria-hidden="true">{avatarEmoji(p.avatar)}</span>
    </span>
  );
}

const Coin = ({ cls = "" }: { cls?: string }) => (
  <span class={`zm-coin ${cls}`} aria-hidden="true">
    ?
  </span>
);

function Head({ s, children }: { s: Exclude<ZmTvState, { phase: "intro" | "final" }>; children?: ComponentChildren }) {
  return (
    <header class="zm-head">
      <span class="zm-cat">{CATEGORY_LABELS[s.category]}</span>
      <span class="zm-round">{t.round(s.round, s.total)}</span>
      <span class="zm-spacer" />
      {children}
    </header>
  );
}

function Clock({ endsAt, now }: { endsAt: number; now: number }) {
  const secs = secondsLeft(endsAt, now);
  return (
    <span class={`zm-clock ${secs <= 5 ? "is-hurry" : ""}`} role="timer" aria-label={t.tv.secondsLeft(secs)} data-testid="zm-clock">
      {secs}
    </span>
  );
}

function TimeBar({ endsAt, durationMs, now }: { endsAt: number; durationMs: number; now: number }) {
  return (
    <div class="zm-timebar" aria-hidden="true">
      <span class={secondsLeft(endsAt, now) <= 5 ? "is-hurry" : ""} style={{ transform: `scaleX(${1 - progress(now, endsAt - durationMs, endsAt)})` }} />
    </div>
  );
}

function Seats({ players, cls, coins = true }: { players: ZmPlayerInfo[]; cls: (id: string) => string; coins?: boolean }) {
  return (
    <div class="zm-seats">
      {players.map((p) => (
        <span key={p.id} class={`zm-seat ${cls(p.id)}`} data-testid={`zm-seat-${p.id}`}>
          <Avatar p={p} />
          <small>{p.name}</small>
          {coins && <b>{t.coinShort(p.coins)}</b>}
        </span>
      ))}
    </div>
  );
}

function Intro({ s, now }: { s: S<"intro">; now: number }) {
  return (
    <div class="zm-intro">
      <h1 class="zm-title">
        <Coin cls="is-spinning" /> {t.title}
      </h1>
      <p class="zm-lead">{t.tv.lead(s.total, s.startCoins)}</p>
      <ol class="zm-rules">
        {t.tv.rules.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ol>
      <p class="zm-mode">{t.tv.mode[s.hidden]}</p>
      <p class="zm-starts">
        {t.tv.startsIn} <b>{secondsLeft(s.endsAt, now)}</b>
      </p>
      <Seats players={s.players} cls={() => ""} />
    </div>
  );
}

function Answer({ s, now, live }: { s: S<"answer">; now: number; live: readonly Player[] }) {
  const active = s.players.filter((p) => !p.left);
  const done = new Set(s.done);
  return (
    <>
      <Head s={s}>
        <Clock endsAt={s.endsAt} now={now} />
      </Head>
      <h2 class="zm-question" data-testid="zm-question">
        {s.text}
      </h2>
      <p class="zm-hint">{t.tv.answerHint}</p>
      <TimeBar endsAt={s.endsAt} durationMs={s.durationMs} now={now} />
      <Seats players={active} cls={(id) => (done.has(id) ? "is-done" : isOffline(live, id) ? "is-off" : "is-waiting")} />
      <p class="zm-count" role="status">
        {t.tv.answered(active.filter((p) => done.has(p.id)).length, active.length)}
      </p>
    </>
  );
}

function Pick({ s, now }: { s: S<"pick">; now: number }) {
  const byId = new Map(s.players.map((p) => [p.id, p]));
  return (
    <>
      <Head s={s}>
        <Clock endsAt={s.endsAt} now={now} />
      </Head>
      <h2 class="zm-question zm-question--small">{s.text}</h2>
      <div class="zm-center">
        <h1 class="zm-title zm-title--mid" data-testid="zm-pick-title">
          {t.tv.pickTitle(byId.get(s.chooserId)?.name ?? "")}
        </h1>
        <p class="zm-lead">{t.tv.drawTitle}</p>
        <Seats players={s.candidates.flatMap((id) => byId.get(id) ?? [])} cls={() => "is-big"} coins={false} />
      </div>
    </>
  );
}

function Draw({ s, now }: { s: S<"draw">; now: number }) {
  const byId = new Map(s.players.map((p) => [p.id, p]));
  const targetIndex = Math.max(0, s.candidates.indexOf(s.targetId));
  const elapsed = now - s.startedAt;
  const done = !s.spin || elapsed >= TIMING.drawSpinMs;
  const lit = done ? s.targetId : s.candidates[spinIndex(elapsed, s.candidates.length, targetIndex)];
  return (
    <>
      <Head s={s} />
      <h2 class="zm-question zm-question--small">{s.text}</h2>
      <div class="zm-center">
        <h1 class="zm-title zm-title--mid" role="status" data-testid="zm-draw-title">
          {done ? t.tv.drawDone(byId.get(s.targetId)?.name ?? "") : t.tv.drawTitle}
        </h1>
        <Seats
          players={s.candidates.flatMap((id) => byId.get(id) ?? [])}
          cls={(id) => `is-big ${id === lit ? "is-lit" : "is-dim"} ${done && id === s.targetId ? "is-chosen" : ""}`}
          coins={false}
        />
      </div>
    </>
  );
}

const answerText = (a: ZmAnswer): string => (a.kind === "text" ? a.text : a.kind === "pass" ? t.pass : t.none);

function Delta({ n }: { n: number }) {
  return (
    <span class={`zm-delta ${n > 0 ? "is-plus" : n < 0 ? "is-minus" : ""}`}>
      {t.delta(n)} <Coin cls="zm-coin--mini" />
    </span>
  );
}

function Table({ s, now, live }: { s: S<"doubt"> | S<"flip"> | S<"result">; now: number; live: readonly Player[] }) {
  const byId = new Map(s.players.map((p) => [p.id, p]));
  const target = s.targetId === null ? undefined : byId.get(s.targetId);
  const outcomes = new Map<string, ZmOutcome>(s.phase === "result" ? s.outcomes.map((o) => [o.playerId, o]) : []);
  const others = s.answers.filter((a) => a.playerId !== s.targetId && byId.has(a.playerId));
  const decided = new Set(s.phase === "doubt" ? s.decided : []);
  const doubted = new Set(s.phase === "flip" ? s.doubters : s.phase === "result" ? s.outcomes.filter((o) => o.decision === "doubt").map((o) => o.playerId) : []);
  return (
    <>
      <Head s={s}>{s.phase === "doubt" && <Clock endsAt={s.endsAt} now={now} />}</Head>
      <h2 class="zm-question zm-question--small" data-testid="zm-question">
        {s.text}
      </h2>
      {s.phase === "result" && (
        <p class="zm-solution" data-testid="zm-solution">
          <span>{t.tv.solution}</span> <b>{s.solution}</b>
        </p>
      )}
      <div class={`zm-table ${target ? "" : "is-solo"}`}>
        {target && <Target s={s} p={target} outcome={outcomes.get(target.id)} />}
        <div class={`zm-answers ${others.length > 4 ? "is-dense" : ""}`}>
          {others.map(({ playerId, answer }) => {
            const p = byId.get(playerId)!;
            const o = outcomes.get(playerId);
            return (
              <div key={playerId} class={`zm-row ${o ? (o.correct ? "is-right" : "is-wrong") : ""} ${isOffline(live, playerId) ? "is-off" : ""}`} data-testid={`zm-row-${playerId}`}>
                <Avatar p={p} cls="zm-av--mid" />
                <span class="zm-row__main">
                  <small>{p.name}</small>
                  <b class={answer.kind === "text" ? "" : "is-empty"}>{answerText(answer)}</b>
                </span>
                {decided.has(playerId) && <span class="zm-row__done">✅</span>}
                {doubted.has(playerId) && <Coin cls="is-set" />}
                {o && (
                  <span class="zm-row__sum">
                    <Delta n={o.delta} />
                    <small>{t.coins(p.coins)}</small>
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
      {s.phase === "doubt" && (
        <>
          <TimeBar endsAt={s.endsAt} durationMs={s.durationMs} now={now} />
          <p class="zm-count" role="status">
            {t.tv.decided(others.filter((a) => decided.has(a.playerId)).length, others.length)}
          </p>
        </>
      )}
      {s.phase === "flip" && (
        <p class="zm-verdict" role="status" data-testid="zm-verdict">
          {s.doubters.length === 0 ? t.tv.noDoubt : t.tv.doubtedBy(joinNames(s.doubters.map((id) => byId.get(id)?.name ?? "")))}
        </p>
      )}
      {s.phase === "result" && (
        <p class="zm-verdict" role="status" data-testid="zm-verdict">
          {verdict(s, target)}
        </p>
      )}
    </>
  );
}

function verdict(s: S<"result">, target: ZmPlayerInfo | undefined): string {
  if (!target) return t.tv.noTarget;
  const count = (d: ZmOutcome["decision"]): number => s.outcomes.filter((o) => o.decision === d).length;
  return s.outcomes.find((o) => o.playerId === target.id)?.correct ? t.tv.verdictRight(target.name, count("doubt")) : t.tv.verdictWrong(target.name, count("believe"));
}

function Target({ s, p, outcome }: { s: S<"doubt"> | S<"flip"> | S<"result">; p: ZmPlayerInfo; outcome: ZmOutcome | undefined }) {
  const claim = s.phase === "result" ? null : s.claim;
  const answer: ZmAnswer | null = s.phase === "flip" ? s.hidden : s.phase === "result" ? (s.answers.find((a) => a.playerId === p.id)?.answer ?? null) : null;
  return (
    <section class="zm-target" style={{ "--c": playerColor(p.color) }} data-testid="zm-target">
      <h3>{s.phase === "doubt" ? t.tv.doubtTitle(p.name) : t.tv.flipTitle(p.name)}</h3>
      <Avatar p={p} cls="zm-av--big" />
      <div key={answer ? "open" : "covered"} class={`zm-card ${answer ? "is-open" : ""} ${outcome ? (outcome.correct ? "is-right" : "is-wrong") : ""}`} data-testid="zm-card">
        <span>{answer ? answerText(answer) : t.covered}</span>
        {outcome && <em class="zm-stamp">{outcome.correct ? t.tv.right : t.tv.wrong}</em>}
      </div>
      {outcome ? (
        <p class="zm-target__sum">
          <Delta n={outcome.delta} /> <small>{t.coins(p.coins)}</small>
        </p>
      ) : (
        <p key={claim ?? "none"} class={`zm-claim ${claim ? "" : "is-silent"}`} data-testid="zm-claim">
          {claim ? `${CLAIM_LABELS[claim].icon} „${CLAIM_LABELS[claim].text}“` : t.tv.noClaim}
        </p>
      )}
    </section>
  );
}

function Final({ s, now }: { s: S<"final">; now: number }) {
  const byId = new Map(s.players.map((p) => [p.id, p]));
  return (
    <div class="zm-final">
      <h1 class="zm-title zm-title--mid">
        <Coin cls="is-spinning" /> {t.tv.final}
      </h1>
      <ol class={`zm-list ${s.players.length > 5 ? "is-dense" : ""}`}>
        {s.players.map((p, i) => (
          <li key={p.id} class={`zm-rank ${p.rank === 1 ? "is-first" : ""} ${p.left ? "is-left" : ""}`} style={{ "--c": playerColor(p.color), animationDelay: `${i * 90}ms` }}>
            <span class="zm-rank__no">{t.rank(p.rank)}</span>
            <Avatar p={p} cls="zm-av--mid" />
            <span class="zm-rank__name">
              {p.name}
              {p.left && <small> ({t.tv.left})</small>}
            </span>
            <span class="zm-rank__coins">{t.coins(p.coins)}</span>
          </li>
        ))}
      </ol>
      <div class="zm-awards" data-testid="zm-awards">
        {s.awards.map((a) => (
          <div key={a.kind} class="zm-award">
            <span class="zm-award__icon" aria-hidden="true">
              {AWARDS[a.kind].icon}
            </span>
            <span class="zm-award__text">
              <b>{AWARDS[a.kind].title}</b>
              <span>{joinNames(a.playerIds.map((id) => byId.get(id)?.name ?? ""))}</span>
              <small>{AWARDS[a.kind].detail(a.count)}</small>
            </span>
          </div>
        ))}
      </div>
      <div class="zm-timebar" role="progressbar" aria-label={t.tv.finalProgress}>
        <span style={{ transform: `scaleX(${progress(now, s.endsAt - s.durationMs, s.endsAt)})` }} />
      </div>
    </div>
  );
}

export default preactTvView<ZmTvState>(ZweifelTv);
