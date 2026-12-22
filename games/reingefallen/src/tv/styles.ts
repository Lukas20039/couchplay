// Stylesheet der TV-View (1920×1080, 1rem = 1/60 der Höhe laut tv-web).
// Kompatibel mit alten Android-TV-WebViews (Chrome ≥ 64): kein Flexbox-gap, kein inset, kein aspect-ratio,
// kein clamp(), Farbverläufe ohne Doppelpositionen. Animationen nur über transform/opacity, nichts blinkt.
// Look: Warnschild (gelbgrüne Tafel, schwarzer Rand, Absperrband), Fehler in Orange mit Fangeisen.
export const TV_CSS = /* css */ `
.rf-tv {
  --rf-accent: #b6e33d;
  --rf-ink: #16180f;
  --rf-panel: #262a1e;
  --rf-dim: #b9bda9;
  --rf-trap: #ff7a45;
  position: absolute; top: 0; left: 0; width: 100%; height: 100%; box-sizing: border-box; overflow: hidden;
  display: flex; flex-direction: column; align-items: center; padding: 2.6rem 5rem 1.8rem;
  color: #f7f9ee; background: #14160f; font-variant-numeric: tabular-nums;
}
/* Absperrband am oberen Rand */
.rf-tv::before {
  content: ""; position: absolute; top: 0; left: 0; width: 100%; height: 1.1rem;
  background: repeating-linear-gradient(-45deg, #b6e33d 0, #b6e33d 1.6rem, #16180f 1.6rem, #16180f 3.2rem);
}
.rf-tv *, .rf-tv *::before, .rf-tv *::after { box-sizing: border-box; }
.rf-tv h1, .rf-tv h2, .rf-tv p, .rf-tv ol, .rf-tv ul { margin: 0; }

/* Avatare */
.rf-av {
  position: relative; width: 4.8rem; height: 4.8rem; flex: none; border-radius: 50%; background: var(--c);
  display: flex; align-items: center; justify-content: center; font-size: 2.8rem; line-height: 1;
}
.rf-av.is-off { opacity: 0.35; }
.rf-av.is-done { box-shadow: 0 0 0 0.35rem var(--rf-accent); }
.rf-av.is-mini { width: 2.8rem; height: 2.8rem; font-size: 1.7rem; }
.rf-av__check {
  position: absolute; right: -0.7rem; bottom: -0.5rem; width: 2.2rem; height: 2.2rem; border-radius: 50%; background: var(--rf-accent); color: var(--rf-ink);
  font-size: 1.6rem; font-weight: 900; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 0 0.25rem #14160f;
}
/* Das Fangeisen ist größer als der Avatar, die Zähne liegen am Rand auf. */
.rf-av .rf-jaws { top: -24%; left: -24%; width: 148%; height: 148%; }

/* Kopfzeile */
.rf-head { width: 100%; display: flex; align-items: center; min-height: 6rem; flex: none; }
.rf-kind { font-size: 2rem; font-weight: 900; color: var(--rf-accent); }
.rf-count { font-size: 1.8rem; color: var(--rf-dim); margin-left: 1.8rem; }
.rf-timebar { flex: 1; height: 1.1rem; border-radius: 1rem; margin: 0 2rem 0 3rem; background: rgba(255,255,255,0.1); overflow: hidden; }
.rf-timebar span { display: block; height: 100%; background: var(--rf-accent); transform-origin: left center; transition: transform 0.25s linear; }
.rf-clock {
  width: 5.4rem; height: 5.4rem; border-radius: 1.2rem; display: flex; align-items: center; justify-content: center;
  font-size: 3rem; font-weight: 900; background: var(--rf-panel);
}
.rf-clock.is-hurry { background: var(--rf-trap); color: var(--rf-ink); }

/* Warnschild mit der Anweisung */
.rf-sign {
  flex: none; width: 100%; margin-top: 0.8rem !important; padding: 1.6rem 3rem; border-radius: 1.8rem; background: var(--rf-accent); color: var(--rf-ink);
  box-shadow: inset 0 0 0 0.5rem var(--rf-accent), inset 0 0 0 1rem var(--rf-ink);
  font-size: 3.4rem; font-weight: 900; line-height: 1.18; text-align: center;
}
.rf-sign.is-short { font-size: 4.2rem; }
.rf-sign.is-long { font-size: 2.9rem; }

.rf-main { flex: 1; min-height: 0; width: 100%; display: flex; align-items: center; justify-content: center; }
.rf-main > :not(:first-child) { margin-left: 5rem; }

/* Was es zu sehen gibt */
.rf-stage { flex: none; max-width: 62rem; text-align: center; }
.rf-word { font-size: 9rem; font-weight: 900; line-height: 1; display: flex; align-items: center; }
.rf-word__shape { font-size: 6rem; margin-right: 2rem; }
.rf-text { font-size: 7rem; font-weight: 900; line-height: 1.15; }
.rf-text.is-sentence { font-size: 4.2rem; max-width: 44rem; padding: 2rem 3rem; border-radius: 1.6rem; background: var(--rf-panel); }
.rf-lightbox { padding: 1.6rem; border-radius: 3rem; background: #000; }
.rf-light {
  display: flex; align-items: center; justify-content: center; width: 20rem; height: 20rem; border-radius: 50%;
  font-size: 4rem; font-weight: 900; color: var(--rf-ink); transition: background-color 0.12s linear;
}
.rf-light.is-rot { background: #ff5b52; }
.rf-light.is-gelb { background: #ffd21f; }
.rf-light.is-blau { background: #4b9bff; }
.rf-light.is-gruen { background: #2fc46f; }
.rf-items { flex: 1; min-height: 0; display: flex; flex-wrap: wrap; align-items: center; align-content: center; justify-content: center; max-width: 78rem; }
.rf-items span { font-size: 7.4rem; line-height: 1; margin: 1.2rem 1.8rem; }
.rf-items.is-small { flex: none; max-width: 44rem; }
.rf-items.is-small span { font-size: 4rem; margin: 0.5rem 0.8rem; }

/* Knöpfe zum Mitlesen */
.rf-pad { display: grid; grid-gap: 1.2rem; gap: 1.2rem; }
.rf-pad--1 { grid-template-columns: minmax(44rem, auto); }
.rf-pad--2 { grid-template-columns: repeat(2, minmax(22rem, auto)); }
.rf-pad--3 { grid-template-columns: repeat(3, 14rem); }
.rf-tile {
  position: relative; min-height: 6rem; padding: 0.6rem 2rem; border-radius: 1.2rem; background: var(--rf-panel); box-shadow: inset 0 0 0 0.18rem rgba(255,255,255,0.18);
  display: flex; align-items: center; justify-content: center; text-align: center; font-size: 2.6rem; font-weight: 800; line-height: 1.15;
}
.rf-pad--1 .rf-tile { min-height: 5.4rem; }
.rf-tile.is-icon { font-size: 4.6rem; }
.rf-pad.is-dense .rf-tile { min-height: 7.4rem; }
.rf-tile.is-s { font-size: 1.9rem; }
.rf-tile.is-m { font-size: 3rem; }
.rf-tile.is-l { font-size: 4.6rem; }
.rf-tile.is-color { background: var(--c); color: var(--rf-ink); }
.rf-tile__shape { margin-right: 1rem; font-size: 3rem; }
.rf-tile__order {
  position: absolute; top: -0.7rem; left: -0.7rem; width: 2.6rem; height: 2.6rem; border-radius: 50%; background: var(--rf-accent); color: var(--rf-ink);
  font-size: 1.7rem; display: flex; align-items: center; justify-content: center;
}
.rf-tile.is-wrong { opacity: 0.35; }
.rf-tile.is-right { box-shadow: 0 0 0 0.45rem var(--rf-accent); }
.rf-padbutton {
  width: 22rem; height: 22rem; border-radius: 50%; padding: 2.4rem; background: var(--rf-trap); color: var(--rf-ink); box-shadow: inset 0 0 0 0.9rem rgba(0,0,0,0.2), 0 1rem 0 #a5441d;
  display: flex; align-items: center; justify-content: center; text-align: center; font-size: 3rem; font-weight: 900; line-height: 1.15;
}

/* Fußzeile: wer ist fertig */
.rf-strip { flex: none; display: flex; align-items: flex-end; justify-content: center; min-height: 7.6rem; }
.rf-strip__item { display: flex; flex-direction: column; align-items: center; margin: 0 0.9rem; width: 8rem; }
.rf-strip__item small { font-size: 1.4rem; font-weight: 700; margin-top: 0.6rem; max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.rf-strip__label { font-size: 1.8rem; font-weight: 700; color: var(--rf-dim); margin-left: 1.6rem; align-self: center; max-width: 24rem; }

/* Auflösung */
.rf-main--reveal .rf-main__left { flex: none; max-width: 56rem; display: flex; flex-direction: column; align-items: center; }
.rf-main__left:empty { display: none !important; }
.rf-main__left:empty + .rf-solution { margin-left: 0 !important; text-align: center; }
.rf-main__left > :not(:first-child) { margin-top: 1.4rem; }
.rf-tv--reveal .rf-sign { padding: 1.35rem 3rem; font-size: 2.4rem; }
.rf-tv--reveal .rf-word { font-size: 4.6rem; }
.rf-tv--reveal .rf-word__shape { font-size: 3.4rem; margin-right: 1.2rem; }
.rf-tv--reveal .rf-text { font-size: 4rem; }
.rf-tv--reveal .rf-text.is-sentence { font-size: 2.4rem; padding: 1rem 2rem; }
.rf-tv--reveal .rf-tile { min-height: 4.4rem; font-size: 2.1rem; padding: 0.4rem 1.6rem; }
.rf-tv--reveal .rf-tile.is-icon { font-size: 3.2rem; }
.rf-tv--reveal .rf-pad.is-dense .rf-tile { min-height: 5rem; }
.rf-tv--reveal .rf-tile__shape { font-size: 2.2rem; }
.rf-tv--reveal .rf-pad { grid-gap: 0.9rem; gap: 0.9rem; }
.rf-tv--reveal .rf-pad--1 { grid-template-columns: minmax(34rem, auto); }
.rf-tv--reveal .rf-pad--2 { grid-template-columns: repeat(2, minmax(16rem, auto)); }
.rf-tv--reveal .rf-pad--3 { grid-template-columns: repeat(3, 11rem); }
.rf-solution { flex: 0 1 44rem; min-width: 0; }
.rf-solution small { display: block; font-size: 1.8rem; font-weight: 800; color: var(--rf-accent); }
.rf-solution strong { display: block; font-size: 4.2rem; font-weight: 900; line-height: 1.1; }
.rf-solution strong.is-long { font-size: 2.8rem; }
.rf-solution p { font-size: 2.1rem; line-height: 1.35; margin-top: 0.8rem !important; }
.rf-verdict { flex: none; font-size: 2.2rem; font-weight: 900; color: var(--rf-dim); }
.rf-results { flex: none; display: flex; justify-content: center; width: 100%; margin-top: 1.4rem; }
.rf-res { width: 11.6rem; margin: 0 0.4rem; padding: 1.5rem 0.5rem 0.7rem; border-radius: 1.2rem; background: var(--rf-panel); display: flex; flex-direction: column; align-items: center; text-align: center; min-width: 0; }
.rf-res__name { margin-top: 1.1rem; font-size: 1.6rem; font-weight: 800; max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.rf-res__out { font-size: 1.6rem; font-weight: 900; }
.rf-res.is-ok .rf-res__out { color: var(--rf-accent); font-size: 1.9rem; }
.rf-res.is-trap .rf-res__out { color: var(--rf-trap); }
.rf-res.is-miss { opacity: 0.7; }
.rf-res__did { font-size: 1.25rem; line-height: 1.2; color: var(--rf-dim); height: 3rem; overflow: hidden; max-width: 100%; margin-top: 0.2rem; }

/* Ansage */
.rf-ready { flex: 1; width: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.rf-ready p { font-size: 2.8rem; font-weight: 800; color: var(--rf-dim); }
.rf-ready__sign {
  margin-top: 2rem !important; padding: 3rem 6rem; border-radius: 2.4rem; background: var(--rf-accent); color: var(--rf-ink);
  box-shadow: inset 0 0 0 0.7rem var(--rf-accent), inset 0 0 0 1.4rem var(--rf-ink); font-size: 6.4rem; font-weight: 900; line-height: 1.1; text-align: center;
  animation: rf-drop 0.35s cubic-bezier(.2,.9,.3,1) both;
}

/* Intro */
.rf-intro, .rf-ranking, .rf-final { display: flex; flex-direction: column; align-items: center; width: 100%; height: 100%; }
.rf-title {
  margin-top: 2rem !important; padding: 1.6rem 5rem; border-radius: 2rem; background: var(--rf-accent); color: var(--rf-ink);
  box-shadow: inset 0 0 0 0.6rem var(--rf-accent), inset 0 0 0 1.2rem var(--rf-ink); font-size: 7rem; font-weight: 900; line-height: 1.1;
}
.rf-title.is-small { margin-top: 0.6rem !important; padding: 0.9rem 3.4rem; font-size: 3.6rem; border-radius: 1.4rem; box-shadow: inset 0 0 0 0.35rem var(--rf-accent), inset 0 0 0 0.7rem var(--rf-ink); }
.rf-lead { font-size: 2.8rem; font-weight: 800; margin-top: 2rem !important; }
.rf-rules { margin-top: 1.4rem !important; padding: 0 0 0 2.4rem; font-size: 2.2rem; line-height: 1.35; max-width: 84rem; }
.rf-rules li { margin-top: 0.8rem; }
.rf-starts { font-size: 2.2rem; color: var(--rf-dim); margin-top: auto !important; }
.rf-starts b { color: var(--rf-accent); font-size: 3.2rem; margin-left: 0.6rem; }
.rf-intro .rf-strip { margin-top: 1.2rem; }
.rf-sub { font-size: 2rem; color: var(--rf-dim); margin-top: 0.8rem !important; }

/* Rangliste */
.rf-list { list-style: none; padding: 0; margin-top: 2.4rem !important; display: grid; grid-gap: 0.9rem 2rem; gap: 0.9rem 2rem; justify-content: center; }
.rf-list--2 { grid-auto-flow: column; }
.rf-row { display: flex; align-items: center; width: 70rem; padding: 0.8rem 2rem; border-radius: 1.2rem; background: var(--rf-panel); font-size: 2.4rem; font-weight: 800; }
.rf-list--2 .rf-row { width: 46rem; }
.rf-row.is-first { box-shadow: 0 0 0 0.3rem var(--rf-accent); }
.rf-row.is-left { opacity: 0.5; }
.rf-row .rf-av { width: 4.4rem; height: 4.4rem; font-size: 2.6rem; margin-right: 1.4rem; }
.rf-row__rank { width: 4rem; color: var(--rf-dim); }
.rf-row__name { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.rf-row__name small { font-size: 1.6rem; color: var(--rf-dim); }
.rf-row__score { min-width: 7rem; text-align: right; }

/* Finale */
.rf-final__body { flex: 1; display: flex; width: 100%; min-height: 0; margin-top: 1.4rem; }
.rf-final__left { width: 48rem; flex: none; display: flex; flex-direction: column; align-items: center; }
.rf-final__right { flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: center; margin-left: 4rem; }
.rf-final__h { font-size: 2.4rem; font-weight: 900; }
.rf-podium { display: flex; align-items: flex-end; justify-content: center; flex: 1; }
.rf-step { display: flex; flex-direction: column; align-items: center; width: 14.4rem; margin: 0 0.5rem; animation: rf-drop 0.5s both; }
.rf-step.is-left { opacity: 0.6; }
.rf-step .rf-av { width: 5.6rem; height: 5.6rem; font-size: 3.3rem; }
.rf-step.r1 .rf-av { width: 7.2rem; height: 7.2rem; font-size: 4.3rem; box-shadow: 0 0 0 0.4rem var(--rf-accent); }
.rf-step__name { font-size: 2rem; font-weight: 900; margin-top: 0.8rem; max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.rf-step__score { font-size: 1.7rem; color: var(--rf-dim); font-weight: 700; }
.rf-step__block { width: 100%; margin-top: 0.8rem; padding-top: 0.6rem; border-radius: 1rem 1rem 0 0; background: var(--rf-panel); font-size: 4.4rem; font-weight: 900; text-align: center; line-height: 1.1; }
.rf-step.r1 .rf-step__block { height: 14rem; background: var(--rf-accent); color: var(--rf-ink); }
.rf-step.r2 .rf-step__block { height: 10rem; }
.rf-step.r3 .rf-step__block { height: 7rem; }
.rf-rest { display: grid; grid-template-columns: auto auto; grid-gap: 0.6rem 0.9rem; gap: 0.6rem 0.9rem; justify-content: center; margin-top: 1.2rem; }
.rf-pill { display: flex; align-items: center; padding: 0.3rem 1.2rem; border-radius: 1rem; background: var(--rf-panel); font-size: 1.6rem; font-weight: 800; }
.rf-pill > :not(:first-child) { margin-left: 0.7rem; }
.rf-pill__name { flex: 1; max-width: 11rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.rf-pill__pts { color: var(--rf-dim); }
.rf-award { display: flex; align-items: center; min-height: 11rem; margin-top: 1.4rem; padding: 1rem 2.2rem; border-radius: 1.4rem; background: var(--rf-panel); }
.rf-award.is-falle { box-shadow: inset 0 0 0 0.35rem var(--rf-trap); }
.rf-award__who { display: flex; flex: none; width: 13rem; justify-content: center; }
.rf-award__who > :not(:first-child) { margin-left: 2.8rem; }
.rf-award__text { flex: 1; min-width: 0; margin-left: 2rem; line-height: 1.25; }
.rf-award__text > * { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.rf-award__text strong { display: block; font-size: 2.4rem; font-weight: 900; }
.rf-award.is-falle strong { color: var(--rf-trap); }
.rf-award__text span { display: block; font-size: 2rem; font-weight: 700; }
.rf-award__text small { display: block; font-size: 1.7rem; color: var(--rf-dim); }
.rf-finalbar { width: 60rem; height: 0.8rem; border-radius: 1rem; background: rgba(255,255,255,0.1); overflow: hidden; margin-top: 1.2rem; flex: none; }
.rf-finalbar span { display: block; height: 100%; background: var(--rf-accent); transform-origin: left center; transition: transform 0.25s linear; }

@keyframes rf-drop { from { transform: translateY(-3rem); opacity: 0; } to { transform: none; opacity: 1; } }
@media (prefers-reduced-motion: reduce) {
  .rf-ready__sign, .rf-step { animation: none; }
}
`;
