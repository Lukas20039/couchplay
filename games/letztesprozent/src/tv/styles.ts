// Stylesheet der TV-View (1920×1080, 1rem = 1/60 der Höhe laut tv-web).
// Kompatibel mit alten Android-TV-WebViews (Chrome ≥ 64): kein Flexbox-gap, kein
// inset, kein aspect-ratio, kein clamp(). Animationen nur über transform/opacity.
export const TV_CSS = /* css */ `
.lp-tv {
  --lp-dim: #aab6d6;
  --lp-panel: #16224a;
  --lp-light: #4de1ff;
  --lp-warm: #ffd866;
  --lp-good: #4fe08f;
  --lp-bad: #ff6f7d;
  position: absolute; top: 0; left: 0; width: 100%; height: 100%; box-sizing: border-box;
  overflow: hidden; display: flex; flex-direction: column; align-items: center;
  padding: 2.2rem 4.5rem 1.8rem; color: #f3f7ff;
  background: radial-gradient(70rem 40rem at 50% 0%, #1b3a78, rgba(27,58,120,0) 75%), #0a1128;
  font-variant-numeric: tabular-nums;
}
.lp-tv *, .lp-tv *::before, .lp-tv *::after { box-sizing: border-box; }
.lp-tv h1, .lp-tv h2, .lp-tv p, .lp-tv ol, .lp-tv ul { margin: 0; padding: 0; }
.lp-tv ol, .lp-tv ul { list-style: none; }

.lp-av {
  width: 4.8rem; height: 4.8rem; flex: none; border-radius: 50%; background: var(--c);
  display: flex; align-items: center; justify-content: center; font-size: 2.8rem; line-height: 1;
}
.lp-av--mid { width: 4.2rem; height: 4.2rem; font-size: 2.5rem; }
.lp-lives { display: inline-flex; align-items: center; height: 1.8rem; }
.lp-lives i { width: 1.2rem; height: 1.2rem; margin: 0 0.25rem; border-radius: 50%; background: rgba(255,255,255,0.16); }
.lp-lives i.is-on { background: var(--lp-warm); box-shadow: 0 0 1rem rgba(255,216,102,0.8); }

/* Mitte: Intro, Ansage, Endstand */
.lp-center { display: flex; flex-direction: column; align-items: center; justify-content: center; width: 100%; flex: 1; min-height: 0; }
.lp-title { font-size: 6.4rem; font-weight: 900; text-align: center; line-height: 1.1; text-shadow: 0 0 4rem rgba(77,225,255,0.6); }
.lp-title--mid { font-size: 4rem; }
.lp-lead { font-size: 2.7rem; font-weight: 800; margin-top: 1rem !important; color: var(--lp-light); text-align: center; }
.lp-rules { margin-top: 2.2rem !important; max-width: 90rem; font-size: 2.2rem; line-height: 1.35; }
.lp-rules li { position: relative; margin-top: 1rem; padding-left: 2.6rem; }
.lp-rules li::before { content: ""; position: absolute; left: 0; top: 0.9rem; width: 1.2rem; height: 1.2rem; border-radius: 50%; background: var(--lp-warm); box-shadow: 0 0 1rem rgba(255,216,102,0.7); }
.lp-starts { margin-top: 2rem !important; font-size: 2.2rem; color: var(--lp-dim); }
.lp-starts b { color: var(--lp-warm); font-size: 3rem; margin-left: 0.6rem; }
.lp-huge { font-size: 22rem; font-weight: 900; line-height: 1; color: #fff; text-shadow: 0 0 6rem rgba(77,225,255,0.85); animation: lp-zoom 0.6s cubic-bezier(.2,1.3,.4,1) both; }
.lp-news { margin-top: 2.4rem !important; padding: 0.9rem 2.4rem !important; border-radius: 99rem; font-size: 2.4rem; font-weight: 800; color: #2b2000; background: var(--lp-warm); }
.lp-news.is-quiet { color: var(--lp-warm); background: rgba(255,216,102,0.12); }

/* Kopf mit Leiter */
.lp-head { width: 100%; display: flex; align-items: center; min-height: 5.6rem; flex: none; }
.lp-ladder { display: flex; align-items: center; }
.lp-ladder li {
  min-width: 3.9rem; margin-right: 0.5rem; padding: 0.4rem 0.6rem; border-radius: 0.9rem; text-align: center; font-size: 1.7rem; font-weight: 800;
  color: var(--lp-dim); background: rgba(255,255,255,0.07);
}
.lp-ladder li.is-past { opacity: 0.4; }
.lp-ladder li.is-now { padding: 0.4rem 1.2rem; font-size: 2.6rem; color: #06202a; background: var(--lp-light); box-shadow: 0 0 2rem rgba(77,225,255,0.6); }
.lp-spacer { flex: 1; }
.lp-pot { padding: 0.4rem 1.5rem; border-radius: 99rem; font-size: 1.9rem; font-weight: 800; color: var(--lp-warm); background: rgba(255,216,102,0.14); }
.lp-clock {
  width: 5.6rem; height: 5.6rem; margin-left: 1.4rem; border-radius: 50%; display: flex; align-items: center; justify-content: center;
  font-size: 2.8rem; font-weight: 900; background: var(--lp-panel); box-shadow: inset 0 0 0 0.3rem rgba(255,255,255,0.18);
}
.lp-clock.is-hurry { color: var(--lp-bad); box-shadow: inset 0 0 0 0.3rem var(--lp-bad); }

/* Rätsel */
.lp-question { flex: none; margin-top: 1.4rem !important; max-width: 98rem; text-align: center; font-size: 3.7rem; font-weight: 900; line-height: 1.2; }
.lp-question.is-long { font-size: 3rem; line-height: 1.25; }
.lp-question.is-xlong { font-size: 2.6rem; line-height: 1.3; }
.lp-question--small, .lp-question--small.is-long { font-size: 2.3rem; line-height: 1.25; margin-top: 0.8rem !important; }
.lp-question--small.is-xlong { font-size: 2rem; }
.lp-stage { flex: 1; width: 100%; min-height: 0; display: flex; align-items: center; justify-content: center; padding: 1rem 0; }
.lp-visual { flex: none; max-width: 60rem; padding: 1.4rem 2.6rem; border-radius: 2rem; background: rgba(6,11,30,0.6); box-shadow: inset 0 0 0 0.2rem rgba(77,225,255,0.35); font-size: 3.2rem; }
.lp-stage > .lp-visual + * { margin-left: 3.4rem; }
.lp-lines { font-size: 0.9em; font-weight: 800; line-height: 1.32; white-space: pre-wrap; }
.lp-grid__row { display: flex; justify-content: center; }
.lp-grid__row span { display: flex; align-items: center; justify-content: center; min-width: 1.5em; height: 1.4em; padding: 0 0.12em; font-weight: 900; line-height: 1; }
.lp-grid.is-wide { font-size: 0.9em; }
.lp-grid.is-wide .lp-grid__row span { min-width: 1.25em; }
.lp-grid__row span.is-gap { color: #06202a; background: var(--lp-warm); border-radius: 0.2em; }
.lp-fig { display: block; }
.lp-fig line, .lp-fig circle { fill: none; stroke: #f3f7ff; stroke-width: 2.4; stroke-linecap: round; }
.lp-fig text { fill: #f3f7ff; font-size: 13px; font-weight: 800; text-anchor: middle; }
.lp-options { display: grid; grid-template-columns: 1fr 1fr; grid-gap: 1.2rem; gap: 1.2rem; flex: 0 1 60rem; min-width: 0; }
.lp-options.is-single { grid-template-columns: 1fr; grid-gap: 0.8rem; gap: 0.8rem; flex-basis: 50rem; }
.lp-options li { display: flex; align-items: center; justify-content: center; min-height: 6.4rem; padding: 0.6rem 1.6rem; border-radius: 1.4rem; text-align: center; font-size: 2.6rem; font-weight: 800; line-height: 1.15; background: var(--lp-panel); box-shadow: inset 0 0 0 0.2rem rgba(255,255,255,0.14); }
.lp-options.is-single li { min-height: 4.6rem; font-size: 2.2rem; }
.lp-hint { flex: none; font-size: 2.1rem; font-weight: 700; color: var(--lp-dim); }
.lp-timebar { width: 100%; height: 1rem; border-radius: 1rem; background: rgba(255,255,255,0.1); overflow: hidden; margin-top: 1.2rem; flex: none; }
.lp-timebar span { display: block; height: 100%; background: var(--lp-light); transform-origin: left center; transition: transform 0.25s linear; }
.lp-timebar span.is-hurry { background: var(--lp-bad); }
.lp-count { flex: none; margin-top: 0.4rem !important; font-size: 1.8rem; font-weight: 700; color: var(--lp-dim); }

/* Plätze */
.lp-seats { display: flex; justify-content: center; margin-top: 1.4rem; flex: none; }
.lp-center .lp-seats { margin-top: 2.6rem; }
.lp-seat { position: relative; display: flex; flex-direction: column; align-items: center; width: 11.4rem; }
.lp-seat small { font-size: 1.6rem; font-weight: 700; margin-top: 0.4rem; max-width: 10.8rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.lp-seat em { height: 1.8rem; font-size: 1.4rem; line-height: 1.8rem; font-style: normal; color: var(--lp-dim); }
.lp-seat.is-out .lp-av { filter: grayscale(1); opacity: 0.65; }
.lp-seat.is-waiting .lp-av { opacity: 0.55; }
.lp-seat.is-off { opacity: 0.4; }
.lp-seat.is-done .lp-av { opacity: 1; box-shadow: 0 0 0 0.35rem var(--lp-light); }
.lp-seat.is-done::after, .lp-seat.is-right::after, .lp-seat.is-wrong::after {
  content: "✓"; position: absolute; top: -0.5rem; right: 2.2rem; width: 2.2rem; height: 2.2rem; border-radius: 50%; background: var(--lp-light); color: #06202a; font-size: 1.5rem; font-weight: 900; text-align: center; line-height: 2.2rem;
}
.lp-seat.is-right::after { background: var(--lp-good); }
.lp-seat.is-wrong::after { content: "✕"; background: var(--lp-bad); }
.lp-seat.is-right .lp-av { box-shadow: 0 0 0 0.35rem var(--lp-good); }
.lp-seat.is-hit .lp-lives { animation: lp-shake 0.5s 0.3s both; }
.lp-given { max-width: 10.8rem; margin-top: 0.2rem; font-size: 1.6rem; font-weight: 800; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.lp-seat.is-right .lp-given { color: var(--lp-good); }
.lp-seat.is-wrong .lp-given { color: #ffb3bb; }
.lp-points { font-size: 1.6rem; font-weight: 800; color: var(--lp-dim); }
.lp-seat.is-right .lp-points { font-size: 2rem; line-height: 1.2; color: var(--lp-warm); }

/* Auflösung */
.lp-solution { flex: 0 1 62rem; min-width: 0; display: flex; flex-direction: column; align-items: flex-start; }
.lp-solution:first-child { align-items: center; text-align: center; flex-basis: 84rem; }
.lp-solution span { font-size: 1.8rem; font-weight: 700; color: var(--lp-dim); }
.lp-solution b { margin-top: 0.3rem; padding: 0.3rem 1.8rem; border-radius: 1.2rem; font-size: 4rem; font-weight: 900; line-height: 1.2; color: #06251a; background: var(--lp-good); animation: lp-pop 0.4s cubic-bezier(.3,1.6,.5,1) both; }
.lp-solution p { margin-top: 1.2rem; font-size: 2.3rem; font-weight: 600; line-height: 1.35; }
.lp-stage--reveal .lp-visual { max-width: 46rem; font-size: 2.7rem; }
.lp-verdict { flex: none; font-size: 2.3rem; font-weight: 900; color: var(--lp-light); text-align: center; }
.lp-verdict.is-jackpot { padding: 0.5rem 2.4rem; border-radius: 99rem; color: #2b2000; background: var(--lp-warm); animation: lp-pop 0.5s cubic-bezier(.3,1.6,.5,1) both; }

/* Endstand */
.lp-list { margin-top: 1.6rem !important; width: 78rem; }
.lp-rank { display: flex; align-items: center; padding: 0.7rem 1.8rem; border-radius: 1.4rem; background: rgba(6,11,30,0.55); font-size: 2.4rem; font-weight: 800; animation: lp-slide 0.4s both; }
.lp-rank + .lp-rank { margin-top: 0.7rem; }
.lp-list.is-dense .lp-rank { padding: 0.25rem 1.8rem; font-size: 2rem; }
.lp-list.is-dense .lp-rank + .lp-rank { margin-top: 0.4rem; }
.lp-list.is-dense .lp-av { width: 3.3rem; height: 3.3rem; font-size: 2rem; }
.lp-rank.is-first { box-shadow: inset 0 0 0 0.3rem var(--lp-warm); }
.lp-rank.is-left { opacity: 0.5; }
.lp-rank__no { width: 4rem; color: var(--lp-dim); }
.lp-rank__name { flex: 1; min-width: 0; margin-left: 1.4rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.lp-rank__score { width: 14rem; text-align: right; color: var(--lp-warm); }
.lp-awards { display: flex; justify-content: center; margin-top: 1.6rem; flex: none; }
.lp-award { display: flex; align-items: center; width: 33rem; margin: 0 0.7rem; padding: 0.8rem 1.4rem; border-radius: 1.4rem; background: rgba(77,225,255,0.12); }
.lp-award__icon { font-size: 3.2rem; margin-right: 1.1rem; }
.lp-award__text { display: flex; flex-direction: column; min-width: 0; line-height: 1.25; }
.lp-award__text b { font-size: 1.6rem; color: var(--lp-light); }
.lp-award__text span { font-size: 2rem; font-weight: 900; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.lp-award__text small { font-size: 1.5rem; color: var(--lp-dim); }

@keyframes lp-zoom { from { transform: scale(0.4); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes lp-pop { from { transform: scale(0.6); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes lp-shake { 0%, 100% { transform: none; } 25% { transform: translateX(-0.6rem); } 75% { transform: translateX(0.6rem); } }
@keyframes lp-slide { from { transform: translateX(-3rem); opacity: 0; } to { transform: none; opacity: 1; } }
@media (prefers-reduced-motion: reduce) {
  .lp-huge, .lp-solution b, .lp-verdict.is-jackpot, .lp-rank, .lp-seat.is-hit .lp-lives { animation-duration: 0.01ms; }
}
`;
