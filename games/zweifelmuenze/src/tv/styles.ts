// Stylesheet der TV-View (1920×1080, 1rem = 1/60 der Höhe laut tv-web).
// Kompatibel mit alten Android-TV-WebViews (Chrome ≥ 64): kein Flexbox-gap, kein
// inset, kein aspect-ratio, kein clamp(). Animationen nur über transform/opacity.
export const TV_CSS = /* css */ `
.zm-tv {
  --zm-dim: #b7c4bd;
  --zm-panel: #17352c;
  --zm-gold: #f2b632;
  --zm-good: #4fe08f;
  --zm-bad: #ff6b6b;
  position: absolute; top: 0; left: 0; width: 100%; height: 100%; box-sizing: border-box;
  overflow: hidden; display: flex; flex-direction: column; align-items: center;
  padding: 2.2rem 5rem 2rem; color: #f6fbf4;
  background: radial-gradient(80rem 44rem at 50% 45%, #1d5a45, rgba(29,90,69,0) 75%), #0b1f1a;
  font-variant-numeric: tabular-nums;
}
.zm-tv *, .zm-tv *::before, .zm-tv *::after { box-sizing: border-box; }
.zm-tv h1, .zm-tv h2, .zm-tv h3, .zm-tv p, .zm-tv ol { margin: 0; }

.zm-av {
  width: 5.6rem; height: 5.6rem; flex: none; border-radius: 50%; background: var(--c);
  display: flex; align-items: center; justify-content: center; font-size: 3.3rem; line-height: 1;
}
.zm-av--mid { width: 4.4rem; height: 4.4rem; font-size: 2.6rem; }
.zm-av--big { width: 8.4rem; height: 8.4rem; font-size: 5rem; }

/* Die Münze: Fragezeichen auf Gold */
.zm-coin {
  display: inline-flex; align-items: center; justify-content: center; flex: none; vertical-align: middle;
  width: 3.8rem; height: 3.8rem; border-radius: 50%; font-size: 2.3rem; font-weight: 900; line-height: 1; color: #7a4d00;
  background: radial-gradient(circle at 35% 30%, #ffe9a3, #f2b632 60%, #c98a12); box-shadow: inset 0 0 0 0.3rem #d99a1e, 0 0.4rem 0 #8a5c08;
}
.zm-coin--mini { width: 1.9rem; height: 1.9rem; font-size: 1.2rem; box-shadow: inset 0 0 0 0.15rem #d99a1e; }
.zm-title .zm-coin { width: 6rem; height: 6rem; font-size: 3.8rem; margin-right: 1.6rem; }
.zm-title--mid .zm-coin { width: 4.6rem; height: 4.6rem; font-size: 3rem; }
.zm-coin.is-spinning { animation: zm-turn 2.6s ease-in-out infinite; }
.zm-coin.is-set { margin-left: 1rem; animation: zm-drop 0.5s cubic-bezier(.3,1.5,.5,1) both; }

/* Intro */
.zm-intro, .zm-final, .zm-center { display: flex; flex-direction: column; align-items: center; justify-content: center; width: 100%; flex: 1; min-height: 0; }
.zm-title { font-size: 5.6rem; font-weight: 900; text-align: center; display: flex; align-items: center; justify-content: center; }
.zm-title--mid { font-size: 4.4rem; }
.zm-lead { font-size: 2.6rem; font-weight: 800; margin-top: 1.2rem !important; color: var(--zm-gold); }
.zm-rules { margin-top: 2.2rem !important; padding-left: 3rem; font-size: 2.3rem; line-height: 1.35; max-width: 88rem; }
.zm-rules li { margin-top: 0.9rem; }
.zm-mode { margin-top: 2rem !important; font-size: 2rem; color: var(--zm-dim); }
.zm-starts { margin-top: 1.6rem !important; font-size: 2.2rem; color: var(--zm-dim); }
.zm-starts b { color: var(--zm-gold); font-size: 3rem; margin-left: 0.6rem; }

/* Kopf */
.zm-head { width: 100%; display: flex; align-items: center; min-height: 6.2rem; flex: none; }
.zm-cat { font-size: 1.8rem; font-weight: 800; padding: 0.4rem 1.4rem; border-radius: 99rem; background: rgba(242,182,50,0.18); color: #ffd980; }
.zm-round { font-size: 1.8rem; color: var(--zm-dim); margin-left: 1.6rem; }
.zm-spacer { flex: 1; }
.zm-clock {
  width: 6.2rem; height: 6.2rem; border-radius: 50%; display: flex; align-items: center; justify-content: center;
  font-size: 3rem; font-weight: 900; background: var(--zm-panel); box-shadow: inset 0 0 0 0.3rem rgba(255,255,255,0.18);
}
.zm-clock.is-hurry { color: var(--zm-bad); box-shadow: inset 0 0 0 0.3rem var(--zm-bad); }

.zm-question { flex: 1; display: flex; align-items: center; justify-content: center; text-align: center; font-size: 5rem; font-weight: 900; line-height: 1.18; max-width: 96rem; }
.zm-question--small { flex: none; font-size: 3rem; line-height: 1.2; max-width: 100rem; margin-top: 0.4rem !important; }
.zm-hint { font-size: 2.3rem; font-weight: 700; color: var(--zm-dim); }
.zm-timebar { width: 100%; height: 1.1rem; border-radius: 1rem; background: rgba(255,255,255,0.1); overflow: hidden; margin-top: 1.6rem; flex: none; }
.zm-timebar span { display: block; height: 100%; background: var(--zm-gold); transform-origin: left center; transition: transform 0.25s linear; }
.zm-timebar span.is-hurry { background: var(--zm-bad); }
.zm-count { font-size: 2rem; font-weight: 700; color: var(--zm-dim); margin-top: 1rem !important; flex: none; }

/* Plätze */
.zm-seats { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: center; margin-top: 2rem; flex: none; }
.zm-seat { position: relative; display: flex; flex-direction: column; align-items: center; width: 11.4rem; }
.zm-seat small { font-size: 1.7rem; font-weight: 700; margin-top: 0.6rem; max-width: 11rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.zm-seat b { font-size: 1.6rem; color: #ffd980; }
.zm-seat.is-waiting .zm-av { opacity: 0.5; }
.zm-seat.is-off { opacity: 0.35; }
.zm-seat.is-done .zm-av { box-shadow: 0 0 0 0.35rem var(--zm-good); }
.zm-seat.is-done::after { content: "✓"; position: absolute; top: -0.6rem; right: 1.8rem; width: 2.4rem; height: 2.4rem; border-radius: 50%; background: var(--zm-good); color: #06251a; font-size: 1.7rem; font-weight: 900; text-align: center; line-height: 2.4rem; }
.zm-center .zm-seats { margin-top: 4rem; max-width: 74rem; }
.zm-seat.is-big { width: 17rem; margin-bottom: 3.4rem; transition: transform 0.12s, opacity 0.12s; }
.zm-seat.is-big .zm-av { width: 9rem; height: 9rem; font-size: 5.4rem; }
.zm-seat.is-big small { font-size: 2.1rem; max-width: 16rem; }
.zm-seat.is-dim { opacity: 0.4; }
.zm-seat.is-lit { transform: scale(1.12); }
.zm-seat.is-lit .zm-av { box-shadow: 0 0 0 0.5rem var(--zm-gold), 0 0 5rem rgba(242,182,50,0.7); }
.zm-seat.is-chosen { animation: zm-chosen 0.6s cubic-bezier(.3,1.6,.5,1) both; }

/* Tisch */
.zm-table { flex: 1; width: 100%; min-height: 0; display: flex; align-items: center; margin-top: 1.2rem; }
.zm-table.is-solo { justify-content: center; }
.zm-target { width: 46rem; flex: none; display: flex; flex-direction: column; align-items: center; margin-right: 4rem; }
.zm-target h3 { font-size: 2.5rem; font-weight: 900; margin-bottom: 1.2rem; max-width: 46rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.zm-target .zm-av { z-index: 1; margin-bottom: -2.4rem; box-shadow: 0 0 0 0.5rem #123b2e; }
.zm-card {
  position: relative; width: 100%; min-height: 13rem; padding: 3.2rem 2rem 1.6rem; border-radius: 2rem; display: flex; align-items: center; justify-content: center; text-align: center;
  font-size: 5.4rem; font-weight: 900; line-height: 1.1; color: rgba(255,255,255,0.85); letter-spacing: 0.1em;
  background: repeating-linear-gradient(135deg, #7c2333, #7c2333 1.6rem, #8b2a3b 1.6rem, #8b2a3b 3.2rem); box-shadow: inset 0 0 0 0.5rem rgba(255,255,255,0.18), 0 1rem 2.4rem rgba(0,0,0,0.35);
}
.zm-card.is-open { font-size: 3.6rem; letter-spacing: 0; color: #17241f; background: #fbf6e6; animation: zm-flip 0.6s both; word-break: break-word; }
.zm-card.is-right { box-shadow: inset 0 0 0 0.6rem #22a862; animation: none; }
.zm-card.is-wrong { box-shadow: inset 0 0 0 0.6rem #d94848; animation: none; }
.zm-stamp {
  position: absolute; right: -1.6rem; bottom: -1.8rem; padding: 0.2rem 1.4rem; border-radius: 0.9rem; font-style: normal; font-size: 2.6rem; color: #fff;
  background: #22a862; transform: rotate(-6deg); animation: zm-stamp 0.4s 0.2s cubic-bezier(.2,1.6,.4,1) both;
}
.is-wrong .zm-stamp { background: #d94848; }
.zm-claim { margin-top: 1.6rem !important; padding: 0.8rem 1.8rem; border-radius: 1.6rem; font-size: 2.3rem; font-weight: 800; color: #17241f; background: #fff; animation: zm-pop 0.35s cubic-bezier(.3,1.6,.5,1) both; }
.zm-claim.is-silent { color: var(--zm-dim); background: rgba(255,255,255,0.08); }
.zm-target__sum { display: flex; align-items: center; margin-top: 2.2rem !important; }
.zm-target__sum small { font-size: 1.9rem; color: var(--zm-dim); margin-left: 1.4rem; }

.zm-answers { flex: 1; min-width: 0; }
.zm-table.is-solo .zm-answers { max-width: 76rem; }
.zm-row { display: flex; align-items: center; padding: 1rem 1.6rem; border-radius: 1.4rem; background: rgba(0,0,0,0.26); }
.zm-row + .zm-row { margin-top: 1rem; }
.zm-answers.is-dense .zm-row { padding: 0.3rem 1.4rem; }
.zm-answers.is-dense .zm-row + .zm-row { margin-top: 0.4rem; }
.zm-answers.is-dense .zm-av { width: 3.3rem; height: 3.3rem; font-size: 2rem; }
/* Ohne verdeckte Person ist die ganze Breite frei: zwei Spalten. */
.zm-table.is-solo .zm-answers.is-dense { max-width: none; display: grid; grid-template-columns: 1fr 1fr; grid-gap: 1rem 1.6rem; gap: 1rem 1.6rem; }
.zm-table.is-solo .zm-answers.is-dense .zm-row { margin-top: 0; min-width: 0; }
.zm-row.is-off { opacity: 0.55; }
.zm-row.is-right { box-shadow: inset 0 0 0 0.25rem var(--zm-good); }
.zm-row__main { flex: 1; min-width: 0; display: flex; flex-direction: column; margin-left: 1.4rem; line-height: 1.2; }
.zm-row__main small { font-size: 1.5rem; color: var(--zm-dim); }
.zm-row__main b { font-size: 2.5rem; font-weight: 800; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.zm-answers.is-dense .zm-row__main { line-height: 1.1; }
.zm-answers.is-dense .zm-row__main small { font-size: 1.35rem; }
.zm-answers.is-dense .zm-row__main b { font-size: 1.9rem; line-height: 1.2; }
.zm-answers.is-dense .zm-row__sum { flex-direction: row-reverse; align-items: center; }
.zm-answers.is-dense .zm-row__sum small { margin-right: 1.2rem; }
.zm-answers.is-dense .zm-row__done { font-size: 1.8rem; line-height: 1; }
.zm-row__main b.is-empty { color: var(--zm-dim); font-weight: 600; }
.zm-row.is-wrong .zm-row__main b { color: #ffb0b0; }
.zm-row__done { font-size: 2.2rem; margin-left: 1rem; }
.zm-answers.is-dense .zm-coin.is-set { width: 2.8rem; height: 2.8rem; font-size: 1.8rem; }
.zm-row__sum { display: flex; flex-direction: column; align-items: flex-end; margin-left: 1.4rem; min-width: 9rem; line-height: 1.2; }
.zm-row__sum small { font-size: 1.5rem; color: var(--zm-dim); }
.zm-delta { display: inline-flex; align-items: center; font-size: 2.3rem; font-weight: 900; color: var(--zm-dim); }
.zm-delta .zm-coin { margin-left: 0.5rem; }
.zm-delta.is-plus { color: var(--zm-good); }
.zm-delta.is-minus { color: var(--zm-bad); }
.zm-target__sum .zm-delta { font-size: 3.4rem; }

.zm-solution { flex: none; margin-top: 1rem !important; font-size: 2.2rem; color: var(--zm-dim); display: flex; align-items: center; }
.zm-tv--result .zm-question { font-size: 2.5rem; }
.zm-solution b { font-size: 3rem; font-weight: 900; color: #06251a; background: var(--zm-good); padding: 0.2rem 1.8rem; border-radius: 1.2rem; margin-left: 1.2rem; animation: zm-pop 0.4s cubic-bezier(.3,1.6,.5,1) both; }
.zm-verdict { flex: none; margin-top: 1rem !important; font-size: 2.6rem; font-weight: 900; color: var(--zm-gold); text-align: center; }

/* Endstand */
.zm-list { list-style: none; padding: 0; margin-top: 1.8rem !important; width: 74rem; }
.zm-rank { display: flex; align-items: center; padding: 0.8rem 1.8rem; border-radius: 1.4rem; background: rgba(0,0,0,0.28); font-size: 2.5rem; font-weight: 800; animation: zm-slide 0.4s both; }
.zm-rank + .zm-rank { margin-top: 0.8rem; }
.zm-list.is-dense .zm-rank { padding: 0.3rem 1.8rem; font-size: 2.1rem; }
.zm-list.is-dense .zm-rank + .zm-rank { margin-top: 0.45rem; }
.zm-list.is-dense .zm-av { width: 3.5rem; height: 3.5rem; font-size: 2.1rem; }
.zm-rank.is-first { box-shadow: inset 0 0 0 0.3rem var(--zm-gold); }
.zm-rank.is-left { opacity: 0.5; }
.zm-rank__no { width: 4rem; color: var(--zm-dim); }
.zm-rank__name { flex: 1; min-width: 0; margin-left: 1.4rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.zm-rank__coins { color: #ffd980; }
.zm-awards { display: flex; justify-content: center; margin-top: 1.8rem; flex: none; }
.zm-award { display: flex; align-items: center; width: 33rem; margin: 0 0.7rem; padding: 0.8rem 1.4rem; border-radius: 1.4rem; background: rgba(242,182,50,0.14); }
.zm-award__icon { font-size: 3.4rem; margin-right: 1.1rem; }
.zm-award__text { display: flex; flex-direction: column; min-width: 0; line-height: 1.25; }
.zm-award__text b { font-size: 1.6rem; color: var(--zm-gold); }
.zm-award__text span { font-size: 2rem; font-weight: 900; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.zm-award__text small { font-size: 1.5rem; color: var(--zm-dim); }

@keyframes zm-turn { 0%, 100% { transform: scaleX(1); } 50% { transform: scaleX(0.12); } }
@keyframes zm-drop { from { transform: translateY(-8rem); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes zm-flip { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes zm-stamp { from { transform: rotate(-6deg) scale(2.6); opacity: 0; } to { transform: rotate(-6deg) scale(1); opacity: 1; } }
@keyframes zm-pop { from { transform: scale(0.6); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes zm-chosen { from { transform: scale(1.12); } 50% { transform: scale(1.4); } to { transform: scale(1.25); } }
@keyframes zm-slide { from { transform: translateX(-3rem); opacity: 0; } to { transform: none; opacity: 1; } }
@media (prefers-reduced-motion: reduce) {
  .zm-coin.is-spinning { animation: none; }
  .zm-coin.is-set, .zm-card.is-open, .zm-stamp, .zm-claim, .zm-solution b, .zm-seat.is-chosen, .zm-rank { animation-duration: 0.01ms; }
}
`;
