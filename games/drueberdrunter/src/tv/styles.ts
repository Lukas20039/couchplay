// Stylesheet der TV-View (1920×1080, 1rem = 1/60 der Höhe laut tv-web).
// Kompatibel mit alten Android-TV-WebViews (Chrome ≥ 64): kein Flexbox-gap, kein
// inset, kein aspect-ratio, kein clamp(). Animationen nur über transform/opacity.
// Farben: Türkis = hinauf/drüber, Orange = hinunter/drunter; Messing für Kabine und Werte.
export const TV_CSS = /* css */ `
.dd-tv {
  --dd-dim: #a9bcc9;
  --dd-panel: #16283a;
  --dd-up: #35c2a5;
  --dd-down: #ff9a5c;
  --dd-brass: #f4cf7a;
  --dd-bad: #ff6b6b;
  position: absolute; top: 0; left: 0; width: 100%; height: 100%; box-sizing: border-box;
  overflow: hidden; display: flex; flex-direction: column; align-items: center;
  padding: 1.8rem 5rem 1.4rem; color: #f3f9ff;
  background: linear-gradient(180deg, rgba(53,194,165,0.16), rgba(53,194,165,0) 38%, rgba(255,154,92,0) 62%, rgba(255,154,92,0.14)), var(--bg, #0e1224);
  font-variant-numeric: tabular-nums;
}
.dd-tv *, .dd-tv *::before, .dd-tv *::after { box-sizing: border-box; }
.dd-tv h1, .dd-tv h2, .dd-tv p, .dd-tv ol { margin: 0; }

/* Avatare */
.dd-av {
  position: relative; width: 5rem; height: 5rem; flex: none; border-radius: 50%; background: var(--c);
  display: flex; align-items: center; justify-content: center; font-size: 3rem; line-height: 1;
  box-shadow: 0 0 0 0.3rem rgba(0,0,0,0.25);
}
.dd-av.is-waiting { opacity: 0.55; }
.dd-av.is-off { opacity: 0.3; filter: grayscale(1); }
.dd-av.is-done { box-shadow: 0 0 0 0.3rem var(--dd-brass); }
.dd-av.is-right { box-shadow: 0 0 0 0.4rem var(--dd-up), 0 0 2rem rgba(53,194,165,0.8); animation: dd-pop 0.4s both; }
.dd-av.is-wrong { opacity: 0.6; box-shadow: 0 0 0 0.3rem var(--dd-bad); }
.dd-av__badge {
  position: absolute; right: -0.9rem; bottom: -0.5rem; min-width: 2.2rem; height: 2.2rem; border-radius: 50%; font-size: 1.8rem;
  display: flex; align-items: center; justify-content: center;
}
.dd-av__badge--up { background: var(--dd-up); color: #04231d; font-size: 1.3rem; }
.dd-av__badge--down { background: var(--dd-down); color: #331400; font-size: 1.3rem; }
.dd-av__double {
  position: absolute; left: -1.3rem; top: -0.5rem; padding: 0.1rem 0.6rem; border-radius: 99rem; font-size: 1.5rem; font-weight: 900;
  background: var(--dd-brass); color: #2b1d00;
}
.dd-av--mini { width: 3.4rem; height: 3.4rem; font-size: 2rem; box-shadow: none; }

/* Ganzseitige Ansichten */
.dd-page { display: flex; flex-direction: column; align-items: center; width: 100%; height: 100%; }
.dd-page--mid { justify-content: center; }
.dd-title { font-size: 4.8rem; font-weight: 900; text-align: center; line-height: 1.15; }
.dd-title__up { color: var(--dd-up); }
.dd-title__down { color: var(--dd-down); }
.dd-lead { font-size: 2.6rem; font-weight: 800; margin-top: 1.2rem !important; text-align: center; }
.dd-sub { font-size: 2rem; color: var(--dd-dim); margin-top: 0.4rem !important; }
.dd-cats { display: flex; flex-wrap: wrap; justify-content: center; margin-top: 1.6rem; max-width: 92rem; }
.dd-cats span { font-size: 1.6rem; font-weight: 700; padding: 0.4rem 1.2rem; margin: 0.4rem; border-radius: 0.8rem; background: rgba(53,194,165,0.18); color: #b6f0e3; }
.dd-rules { margin-top: 1.8rem !important; padding: 0 0 0 2.4rem; font-size: 2.1rem; color: #d3e0ea; max-width: 92rem; }
.dd-rules li { margin-top: 0.8rem; }
.dd-starts { margin-top: 2.2rem !important; font-size: 2.2rem; color: var(--dd-dim); }
.dd-starts b { color: var(--dd-brass); font-size: 3rem; margin-left: 0.6rem; }
.dd-people { display: flex; flex-wrap: wrap; justify-content: center; margin-top: 2.2rem; }
.dd-people__item { display: flex; flex-direction: column; align-items: center; width: 11rem; }
.dd-people__item small { font-size: 1.6rem; font-weight: 700; margin-top: 0.6rem; max-width: 10.4rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

/* Themenkarte */
.dd-topic__lead { font-size: 2.2rem; font-weight: 800; color: var(--dd-dim); }
.dd-topic {
  display: flex; flex-direction: column; align-items: center; margin-top: 2rem; padding: 3rem 7rem 3.4rem; border-radius: 2rem;
  background: var(--dd-panel); box-shadow: inset 0 0 0 0.3rem rgba(244,207,122,0.6), 0 1.4rem 4rem rgba(0,0,0,0.4); animation: dd-arrive 0.7s cubic-bezier(.2,1.1,.4,1) both;
}
.dd-topic__icon { font-size: 7rem; line-height: 1.1; }
.dd-topic__stand { font-size: 1.8rem; color: var(--dd-dim); margin-top: 0.8rem !important; }
.dd-means { display: flex; margin-top: 3rem; }
.dd-means span { font-size: 2.2rem; font-weight: 800; padding: 0.7rem 2rem; margin: 0 1rem; border-radius: 1rem; }
.dd-means__up { background: rgba(53,194,165,0.2); color: #a4f0de; }
.dd-means__down { background: rgba(255,154,92,0.2); color: #ffd2b3; }

/* Kopf */
.dd-head { width: 100%; display: flex; align-items: center; height: 5.6rem; flex: none; }
.dd-head__topic { font-size: 1.9rem; font-weight: 800; padding: 0.5rem 1.4rem; border-radius: 0.8rem; background: rgba(53,194,165,0.18); color: #b6f0e3; white-space: nowrap; }
.dd-head__round { font-size: 1.8rem; color: var(--dd-dim); margin-left: 1.6rem; white-space: nowrap; }
.dd-floors { flex: 1; display: flex; justify-content: flex-end; margin-right: 2rem; }
.dd-floors i { width: 1.6rem; height: 1.6rem; margin-left: 0.7rem; border-radius: 0.4rem; background: rgba(255,255,255,0.12); }
.dd-floors i.is-past { background: var(--dd-up); }
.dd-floors i.is-now { background: var(--dd-brass); transform: scale(1.3); }
.dd-clock {
  width: 5.6rem; height: 5.6rem; border-radius: 1rem; display: flex; align-items: center; justify-content: center;
  font-size: 3rem; font-weight: 900; color: var(--dd-brass); background: #0a1420; box-shadow: inset 0 0 0 0.25rem rgba(244,207,122,0.5);
}
.dd-clock.is-idle { opacity: 0.25; }
.dd-clock.is-hurry { color: var(--dd-bad); box-shadow: inset 0 0 0 0.3rem var(--dd-bad); }
.dd-question { text-align: center; font-size: 3.6rem; font-weight: 900; line-height: 1.2; margin-top: 0.6rem !important; flex: none; white-space: nowrap; }
.dd-question.is-up { color: var(--dd-up); animation: dd-pop 0.4s both; }
.dd-question.is-down { color: var(--dd-down); animation: dd-pop 0.4s both; }

/* Bühne: Etage links, Schacht rechts */
.dd-stage { width: 100%; height: 32rem; flex: none; display: flex; align-items: center; margin-top: 0.9rem; }
.dd-floor { position: relative; flex: 1; display: flex; align-items: center; padding-right: 3rem; }
.dd-floor__line { position: absolute; left: 0; right: 0; bottom: -0.9rem; height: 0.9rem; border-radius: 0.3rem 0 0 0.3rem; background: linear-gradient(180deg, #55708a, #2c4358); }
.dd-card {
  width: 100%; height: 14.6rem; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center;
  padding: 0.8rem 1.6rem; border-radius: 1.4rem; position: relative;
}
.dd-card--known { background: var(--dd-panel); box-shadow: inset 0 0 0 0.25rem rgba(255,255,255,0.16); animation: dd-from-right 0.6s cubic-bezier(.2,.9,.3,1) both; }
.dd-card__tag { position: absolute; left: 1.4rem; top: 0.8rem; font-size: 1.4rem; font-weight: 800; color: var(--dd-dim); }
.dd-card__label { font-size: 3.1rem; font-weight: 900; line-height: 1.12; }
.dd-card__label.is-long { font-size: 2.6rem; }
.dd-card__value { font-size: 5.2rem; font-weight: 900; line-height: 1.15; color: var(--dd-brass); white-space: nowrap; }
.dd-card__note { font-size: 1.5rem; color: var(--dd-dim); min-height: 2rem; white-space: nowrap; }
.dd-shaft {
  position: relative; width: 50rem; height: 100%; flex: none; display: flex; align-items: center; justify-content: center; border-radius: 1.2rem;
  background: linear-gradient(90deg, #0a121c, #101d2b 12%, #101d2b 88%, #0a121c);
  box-shadow: inset 0 0 0 0.3rem #2c4358, inset 1.4rem 0 0 -0.7rem #55708a, inset -1.4rem 0 0 -0.7rem #55708a; overflow: hidden;
}
.dd-shaft__end { position: absolute; left: 0; width: 100%; text-align: center; font-size: 3rem; font-weight: 900; line-height: 1; opacity: 0.85; }
.dd-shaft__end small { font-size: 2rem; font-weight: 700; opacity: 0.8; margin-left: 0.6rem; }
.dd-shaft__end--up { top: 2.8rem; color: var(--dd-up); }
.dd-shaft__end--down { bottom: 2.8rem; color: var(--dd-down); }
.dd-cabin { position: relative; width: 44rem; }
/* Zwei Seile links und rechts, damit sie die Beschriftung nicht durchstreichen */
.dd-cabin__rope { position: absolute; left: 3rem; right: 3rem; bottom: 100%; height: 40rem; border: solid rgba(244,207,122,0.35); border-width: 0 0.35rem; }
.dd-card--next {
  background: linear-gradient(90deg, #1c3044, #294560 50%, #223a51 50%, #1c3044);
  box-shadow: inset 0 0 0 0.35rem var(--dd-brass), 0 0 2.4rem rgba(0,0,0,0.6); animation: dd-doors 0.5s both;
}
.dd-card--next.is-shaking { animation: dd-shake 0.16s linear infinite; }
.dd-card--next.is-up { background: #14483f; box-shadow: inset 0 0 0 0.4rem var(--dd-up), 0 0 3rem rgba(53,194,165,0.6); }
.dd-card--next.is-down { background: #54311a; box-shadow: inset 0 0 0 0.4rem var(--dd-down), 0 0 3rem rgba(255,154,92,0.55); }
.dd-card__value.is-hidden { color: #fff; }

.dd-timebar { width: 100%; height: 0.9rem; border-radius: 1rem; background: rgba(255,255,255,0.08); overflow: hidden; margin-top: 1.1rem; flex: none; }
.dd-timebar span { display: block; height: 100%; background: var(--dd-brass); transform-origin: left center; transition: transform 0.25s linear; }
.dd-timebar span.is-hurry { background: var(--dd-bad); }

.dd-strip { width: 100%; display: flex; align-items: flex-start; justify-content: center; margin-top: 1.2rem; flex: none; position: relative; }
.dd-strip__item { display: flex; flex-direction: column; align-items: center; width: 10.4rem; }
.dd-strip__name { font-size: 1.5rem; font-weight: 700; margin-top: 0.7rem; max-width: 9.8rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.2; }
.dd-strip__pts { font-size: 1.6rem; font-weight: 900; height: 2rem; line-height: 2rem; white-space: nowrap; color: var(--dd-dim); }
.dd-strip__item.is-right .dd-strip__pts { color: var(--dd-up); }
.dd-strip__item.is-wrong .dd-strip__pts { color: var(--dd-bad); }
.dd-strip__label { position: absolute; right: 0; bottom: 0; left: 0; text-align: center; font-size: 1.6rem; line-height: 2rem; font-weight: 700; color: var(--dd-dim); }

/* Rangliste */
.dd-list { list-style: none; padding: 0; margin-top: 1.6rem !important; width: 76rem; }
.dd-row {
  display: flex; align-items: center; height: 4.9rem; padding: 0 1.8rem; margin-top: 0.7rem; border-radius: 1rem;
  background: var(--dd-panel); box-shadow: inset 0.6rem 0 0 var(--c); font-size: 2.3rem; font-weight: 800; animation: dd-arrive 0.5s both;
}
.dd-row.is-first { box-shadow: inset 0.6rem 0 0 var(--c), 0 0 0 0.25rem var(--dd-brass); }
.dd-row.is-left { color: var(--dd-dim); }
.dd-row .dd-av { width: 3.8rem; height: 3.8rem; font-size: 2.3rem; margin-right: 1.4rem; box-shadow: none; }
.dd-row__rank { width: 4rem; color: var(--dd-dim); }
.dd-row__name { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dd-row__name small { font-size: 1.6rem; color: var(--dd-dim); }
.dd-row__gain { color: var(--dd-up); font-size: 2rem; margin-right: 1.8rem; }
.dd-row__gain.is-loss { color: var(--dd-bad); }
.dd-row__score { min-width: 8rem; text-align: right; }

/* Finale */
.dd-podium { display: flex; align-items: flex-end; justify-content: center; margin-top: 1.6rem; flex: 1; }
.dd-step { display: flex; flex-direction: column; align-items: center; width: 25rem; margin: 0 1rem; animation: dd-rise 0.8s both; }
.dd-step.is-left { color: var(--dd-dim); }
.dd-step .dd-av { width: 7rem; height: 7rem; font-size: 4.2rem; }
.dd-step.r1 .dd-av { width: 8.6rem; height: 8.6rem; font-size: 5.2rem; box-shadow: 0 0 0 0.4rem var(--dd-brass), 0 0 3rem var(--dd-brass); }
.dd-step__name { font-size: 2.6rem; font-weight: 900; margin-top: 0.8rem; max-width: 24rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dd-step__score { font-size: 2.1rem; color: var(--dd-brass); font-weight: 800; }
.dd-step__stats { font-size: 1.6rem; color: var(--dd-dim); font-weight: 700; margin-top: 0.2rem; white-space: nowrap; }
.dd-step__block {
  width: 100%; margin-top: 1rem; border-radius: 0.8rem 0.8rem 0 0; display: flex; align-items: flex-start; justify-content: center;
  padding-top: 0.8rem; font-size: 4.6rem; font-weight: 900; line-height: 1.2; color: #fff;
  background: linear-gradient(180deg, var(--c), rgba(22,40,58,0.9));
}
.dd-step.r1 .dd-step__block { height: 17rem; }
.dd-step.r2 .dd-step__block { height: 11.5rem; }
.dd-step.r3 .dd-step__block { height: 7.5rem; }
.dd-step.r1 { animation-delay: 0.6s; }
.dd-step.r2 { animation-delay: 0.3s; }
.dd-rest { display: flex; flex-wrap: wrap; justify-content: center; max-width: 96rem; margin-top: 1.2rem; }
.dd-chip {
  display: flex; align-items: center; margin: 0.4rem 0.5rem; padding: 0.4rem 1.3rem; border-radius: 1rem;
  background: var(--dd-panel); box-shadow: inset 0 0 0 0.2rem var(--c); font-size: 1.7rem; font-weight: 700;
}
.dd-chip > :not(:first-child) { margin-left: 0.8rem; }
.dd-chip__name { max-width: 11rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dd-chip__pts { color: var(--dd-brass); font-weight: 900; }
.dd-finalbar { width: 60rem; height: 0.8rem; border-radius: 1rem; background: rgba(255,255,255,0.08); overflow: hidden; margin-top: 1.4rem; flex: none; }
.dd-finalbar span { display: block; height: 100%; background: var(--dd-brass); transform-origin: left center; transition: transform 0.25s linear; }

@keyframes dd-pop { from { transform: scale(0.6); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes dd-arrive { from { transform: translateY(5rem); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes dd-from-right { from { transform: translateX(30rem); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes dd-doors { from { transform: scaleX(0.2); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes dd-shake { 0% { transform: translate(0.15rem, 0); } 25% { transform: translate(-0.1rem, 0.2rem); } 50% { transform: translate(-0.15rem, -0.1rem); } 75% { transform: translate(0.1rem, -0.2rem); } 100% { transform: translate(0.15rem, 0); } }
@keyframes dd-rise { from { transform: translateY(8rem); opacity: 0; } to { transform: none; opacity: 1; } }
@media (prefers-reduced-motion: reduce) {
  .dd-av.is-right, .dd-topic, .dd-question.is-up, .dd-question.is-down, .dd-card--known, .dd-card--next, .dd-card--next.is-shaking, .dd-row, .dd-step { animation: none; }
}
`;
