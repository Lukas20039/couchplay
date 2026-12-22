// Stylesheet der TV-View (1920×1080, 1rem = 1/60 der Höhe laut tv-web).
// Kompatibel mit alten Android-TV-WebViews (Chrome ≥ 64): kein Flexbox-gap, kein inset, kein aspect-ratio,
// kein clamp(). Animationen nur über transform/opacity.
// Rechts unten (ca. 17 × 7 rem) schwebt in überspringbaren Phasen der „Weiter“-Knopf von tv-web – dort bleibt frei.
export const TV_CSS = /* css */ `
.eb-tv {
  --eb-dim: #c9b4cf;
  --eb-panel: #2f1a3a;
  --eb-accent: #ff6ba6;
  --eb-gold: #ffd24d;
  --eb-good: #3ddc84;
  --eb-bad: #ff5a5f;
  position: absolute; top: 0; left: 0; width: 100%; height: 100%; box-sizing: border-box;
  overflow: hidden; display: flex; flex-direction: column; align-items: center;
  padding: 2rem 3rem 1.6rem; color: #fdf5ff;
  background:
    radial-gradient(56rem 34rem at 34% 62%, rgba(232,74,138,0.24), rgba(232,74,138,0) 72%),
    radial-gradient(50rem 26rem at 100% 0%, rgba(120,90,255,0.18), rgba(120,90,255,0) 70%),
    #180d22;
  font-variant-numeric: tabular-nums;
}
.eb-tv *, .eb-tv *::before, .eb-tv *::after { box-sizing: border-box; }
.eb-tv h1, .eb-tv h2, .eb-tv p, .eb-tv ol, .eb-tv ul { margin: 0; }
.eb-tv ul, .eb-list { list-style: none; padding: 0; }
.eb-chip { font-size: 1.6rem; font-weight: 800; padding: 0.3rem 1.3rem; border-radius: 99rem; background: rgba(255,107,166,0.2); color: #ffc0d9; }

.eb-av {
  width: 4.8rem; height: 4.8rem; flex: none; border-radius: 50%; background: var(--c);
  display: flex; align-items: center; justify-content: center; font-size: 2.9rem; line-height: 1;
  box-shadow: 0 0 0 0.25rem rgba(0,0,0,0.3);
}

/* Sessel: Lehne, Sitz, zwei Beine */
.eb-chair { position: absolute; left: 50%; bottom: 0; width: 8.4rem; height: 8.6rem; margin-left: -4.2rem; transform-origin: 20% 100%; }
.eb-chair > span { position: absolute; background: var(--c); }
.eb-chair__back { left: 0.9rem; right: 0.9rem; top: 0; height: 5.6rem; border-radius: 1.6rem 1.6rem 0.4rem 0.4rem; opacity: 0.55; }
.eb-chair__seat { left: 0; right: 0; top: 5.2rem; height: 1.6rem; border-radius: 0.8rem; box-shadow: inset 0 -0.5rem 0 rgba(0,0,0,0.25); }
.eb-chair__leg { top: 6.4rem; width: 0.8rem; height: 2.2rem; border-radius: 0 0 0.4rem 0.4rem; opacity: 0.75; }
.eb-chair__leg--l { left: 1rem; }
.eb-chair__leg--r { right: 1rem; }

/* Intro */
.eb-intro, .eb-end, .eb-final, .eb-cat { display: flex; flex-direction: column; align-items: center; width: 100%; height: 100%; }
.eb-title { font-size: 6rem; font-weight: 900; text-align: center; line-height: 1.1; letter-spacing: 0.01em; }
.eb-title--mid { font-size: 4.2rem; max-width: 98rem; }
.eb-lead { font-size: 2.6rem; font-weight: 800; margin-top: 0.8rem !important; color: var(--eb-accent); }
.eb-groups { display: flex; flex-wrap: wrap; justify-content: center; margin-top: 1.2rem; max-width: 96rem; }
.eb-groups span { font-size: 1.6rem; font-weight: 700; padding: 0.3rem 1.2rem; margin: 0.3rem; border-radius: 99rem; background: rgba(255,107,166,0.16); color: #ffc0d9; }
.eb-rules { margin-top: 1.4rem !important; padding: 0 0 0 3rem; font-size: 2.1rem; line-height: 1.35; max-width: 92rem; }
.eb-rules li { margin-top: 0.7rem; }
.eb-row-of-chairs { display: flex; justify-content: center; margin-top: 2.4rem; }
.eb-sitter { position: relative; display: flex; flex-direction: column; align-items: center; width: 11.5rem; height: 11.6rem; }
.eb-sitter .eb-chair { bottom: 3rem; }
.eb-sitter .eb-av { position: absolute; top: 0.8rem; }
.eb-sitter small { position: absolute; bottom: 0; font-size: 1.6rem; font-weight: 700; max-width: 11rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.eb-starts { margin-top: 1.2rem !important; font-size: 2.2rem; color: var(--eb-dim); }
.eb-starts b { color: var(--eb-accent); font-size: 3rem; margin-left: 0.5rem; }

/* Kategorie-Ansage */
.eb-cat { justify-content: center; padding-bottom: 5rem; text-align: center; }
.eb-cat__round { font-size: 2.2rem; font-weight: 700; color: var(--eb-dim); margin-bottom: 1.4rem !important; }
.eb-cat__group { font-size: 2.2rem; }
.eb-cat__title { font-size: 7rem; font-weight: 900; line-height: 1.12; margin-top: 2rem !important; max-width: 96rem; animation: eb-zoom 0.5s cubic-bezier(.3,1.4,.5,1) both; }
.eb-cat__hint { font-size: 2.8rem; color: var(--eb-dim); margin-top: 1.2rem !important; }
.eb-cat__starter { display: flex; align-items: center; font-size: 3rem; font-weight: 800; margin-top: 3.4rem !important; }
.eb-cat__starter .eb-av { margin-right: 1.2rem; }

/* Kopf */
.eb-head { width: 100%; display: flex; align-items: flex-end; height: 8rem; flex: none; }
.eb-head__main { flex: 1; min-width: 0; }
.eb-head__meta { display: flex; align-items: center; font-size: 1.7rem; font-weight: 700; color: var(--eb-dim); }
.eb-head__meta > :not(:first-child) { margin-left: 1.6rem; }
.eb-head__title { font-size: 4rem; font-weight: 900; line-height: 1.2; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 0.4rem !important; }
.eb-head__title.is-long { font-size: 3rem; line-height: 1.6; }
.eb-open { flex: none; margin-left: 2rem; font-size: 2.2rem; font-weight: 800; color: var(--eb-gold); padding-bottom: 0.7rem; }

.eb-main { flex: 1; width: 100%; display: flex; min-height: 0; margin-top: 1rem; }
.eb-circle { position: relative; width: 65rem; height: 47rem; flex: none; }

/* Uhr in der Kreismitte */
.eb-clock { position: absolute; left: 50%; top: 50%; width: 19rem; height: 19rem; margin: -9.5rem 0 0 -9.5rem; border-radius: 50%; background: rgba(0,0,0,0.28); }
.eb-clock svg { position: absolute; top: 0; left: 0; width: 100%; height: 100%; transform: rotate(-90deg); }
.eb-clock circle { fill: none; stroke-width: 5; }
.eb-clock__track { stroke: rgba(255,255,255,0.1); }
.eb-clock__ring { stroke: var(--c); transition: stroke-dashoffset 0.25s linear; }
.eb-clock.is-hurry .eb-clock__ring { stroke: var(--eb-bad); }
.eb-clock.is-idle { opacity: 0.35; }
.eb-clock__text { position: absolute; top: 0; left: 0; width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 0 1.6rem; }
.eb-clock__text.has-bubble { justify-content: flex-start; padding-top: 2rem; }
.eb-clock__name { font-size: 2.2rem; font-weight: 900; line-height: 1.15; max-width: 14.5rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.eb-clock__secs { font-size: 7rem; font-weight: 900; line-height: 1; }
.eb-clock__text.has-bubble .eb-clock__secs { font-size: 5.4rem; }
.eb-clock.is-hurry .eb-clock__secs { color: var(--eb-bad); }
.eb-clock__text small { font-size: 1.6rem; font-weight: 700; color: var(--eb-dim); line-height: 1.2; }

/* Sprechblase: beim Tippen über der unteren Uhrhälfte, in der Pause mittig */
.eb-bubble {
  position: absolute; left: 50%; top: 50%; width: 27.6rem; margin: 0.6rem 0 0 -13.8rem; min-height: 7rem; padding: 0.8rem 1.6rem;
  display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center;
  border-radius: 1.8rem; background: #44264f; box-shadow: inset 0 0 0 0.25rem var(--tone), 0 0.8rem 2.4rem rgba(0,0,0,0.45); z-index: 3;
  animation: eb-pop 0.25s cubic-bezier(.3,1.5,.5,1) both;
}
.eb-bubble.is-beat { margin-top: -5rem; min-height: 10rem; }
.eb-bubble.is-good { --tone: var(--eb-good); }
.eb-bubble.is-bad { --tone: var(--eb-bad); }
.eb-bubble.is-warn { --tone: var(--eb-gold); }
.eb-bubble.is-info { --tone: var(--eb-accent); }
.eb-bubble b { font-size: 2.4rem; font-weight: 900; line-height: 1.12; max-width: 100%; overflow: hidden; text-overflow: ellipsis; overflow-wrap: break-word; }
.eb-bubble.is-beat b { font-size: 3.2rem; }
.eb-bubble.is-long b { font-size: 1.6rem; }
.eb-bubble.is-beat.is-long b { font-size: 2.3rem; }
.eb-bubble span { font-size: 1.8rem; font-weight: 800; color: var(--tone); margin-top: 0.2rem; }

/* Sitzplätze */
.eb-seat { position: absolute; width: 11rem; height: 13rem; margin: -6.5rem 0 0 -5.5rem; display: flex; flex-direction: column; align-items: center; }
.eb-seat__stage { position: relative; width: 9rem; height: 8.8rem; flex: none; transition: transform 0.25s; transform-origin: 50% 100%; }
.eb-seat__stage .eb-av { position: absolute; left: 50%; top: 0.7rem; margin-left: -2.4rem; }
.eb-seat__floor { position: absolute; left: 0.4rem; right: 0.4rem; bottom: -0.5rem; height: 1.4rem; border-radius: 50%; background: rgba(0,0,0,0.35); }
.eb-seat__joker {
  position: absolute; right: -0.7rem; top: -0.4rem; width: 2.4rem; height: 2.4rem; border-radius: 0.6rem; transform: rotate(10deg);
  display: flex; align-items: center; justify-content: center; font-size: 1.6rem; font-weight: 900; color: #2a1200; background: var(--eb-gold);
}
.eb-seat__name { font-size: 1.7rem; font-weight: 800; line-height: 1.25; margin-top: 0.5rem; max-width: 11rem; padding: 0 0.6rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.eb-hearts { font-size: 1.6rem; line-height: 1; color: var(--eb-bad); }
.eb-hearts .is-lost { color: rgba(255,255,255,0.18); }
.eb-seat__left { font-size: 1.4rem; font-weight: 700; color: var(--eb-dim); }
.eb-seat.is-active .eb-seat__stage { transform: scale(1.1); }
.eb-seat.is-active .eb-av { box-shadow: 0 0 0 0.35rem #fff, 0 0 2.4rem var(--c); }
.eb-seat.is-active .eb-seat__name { background: #fff; color: #23102e; border-radius: 0.6rem; }
.eb-seat.is-next .eb-seat__name { color: var(--eb-gold); }
.eb-seat.is-off .eb-av { opacity: 0.45; }
.eb-seat.is-shaking .eb-seat__stage { animation: eb-wobble 0.5s 2; }
.eb-seat.is-out .eb-chair { animation: eb-vanish 1.1s ease-in both; }
.eb-seat.is-out .eb-seat__floor { background: none; border: 0.2rem dashed rgba(255,255,255,0.28); }
.eb-seat.is-out .eb-av { opacity: 0.4; transform: translateY(2.6rem) scale(0.85); transition: transform 0.5s 0.8s, opacity 0.5s 0.8s; }
.eb-seat.is-out .eb-seat__name { opacity: 0.55; }

/* Genannte Antworten */
.eb-named { flex: 1; min-width: 0; margin-left: 1.5rem; height: 46.5rem; display: flex; flex-direction: column; padding: 1.2rem 1.4rem; border-radius: 2rem; background: rgba(255,255,255,0.05); }
.eb-named h2 { font-size: 2rem; font-weight: 900; color: var(--eb-dim); flex: none; }
.eb-named__empty { font-size: 1.9rem; color: var(--eb-dim); margin-top: 1rem !important; }
.eb-named__list { flex: 1; min-height: 0; overflow: hidden; display: grid; align-content: start; margin-top: 0.7rem !important; grid-gap: 0.5rem 0.7rem; gap: 0.5rem 0.7rem; }
.eb-named__list li { display: flex; align-items: center; min-width: 0; padding: 0 0.8rem; border-radius: 0.8rem; font-weight: 800; background: rgba(255,255,255,0.07); box-shadow: inset 0.4rem 0 0 var(--c); }
.eb-named__list li span { min-width: 0; margin-left: 0.3rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.eb-named__list li:first-child { animation: eb-pop 0.3s both; background: rgba(255,255,255,0.18); }
.eb-named__list.c1 { grid-template-columns: minmax(0, 1fr); }
.eb-named__list.c1 li { height: 2.9rem; font-size: 1.9rem; }
.eb-named__list.c2 { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
.eb-named__list.c2 li { height: 2.4rem; font-size: 1.55rem; }
.eb-named__list.c3 { grid-template-columns: repeat(3, minmax(0, 1fr)); grid-gap: 0.3rem 0.4rem; gap: 0.3rem 0.4rem; }
.eb-named__list.c3 li { height: 1.85rem; font-size: 1.25rem; padding: 0 0.4rem 0 0.6rem; border-radius: 0.5rem; }
.eb-named__more { font-size: 1.4rem; color: var(--eb-dim); flex: none; }
.eb-named__next { flex: none; margin-top: 0.6rem !important; font-size: 1.8rem; font-weight: 800; color: var(--eb-gold); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

/* Rundenende */
.eb-end__sub { font-size: 2.1rem; color: var(--eb-dim); margin-top: 0.6rem !important; text-align: center; }
.eb-end__cols { display: flex; justify-content: center; align-items: flex-start; width: 100%; margin-top: 2rem; flex: 1; min-height: 0; }
.eb-list { width: 54rem; flex: none; }
.eb-row { display: flex; align-items: center; height: 6rem; padding: 0 1.8rem; margin-bottom: 0.8rem; border-radius: 1.4rem; background: var(--eb-panel); box-shadow: inset 0.5rem 0 0 var(--c); font-size: 2.4rem; font-weight: 800; animation: eb-slide 0.4s both; }
.eb-list.is-dense .eb-row { height: 5rem; margin-bottom: 0.6rem; font-size: 2.1rem; }
.eb-row.is-first { box-shadow: inset 0.5rem 0 0 var(--c), 0 0 0 0.25rem var(--eb-gold); }
.eb-row.is-left { opacity: 0.5; }
.eb-row .eb-av { width: 4.2rem; height: 4.2rem; font-size: 2.5rem; margin-right: 1.2rem; }
.eb-row__rank { width: 3.6rem; color: var(--eb-dim); }
.eb-row__name { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.eb-row__name small { font-size: 1.6rem; color: var(--eb-dim); }
.eb-row__gain { color: var(--eb-good); margin-left: 1rem; }
.eb-row__score { min-width: 6.5rem; text-align: right; }
.eb-missed { flex: 1; min-width: 0; margin-left: 2.4rem; padding: 1.4rem 1.8rem; border-radius: 2rem; background: rgba(255,255,255,0.05); }
.eb-missed h2 { font-size: 2.2rem; font-weight: 900; color: var(--eb-gold); }
.eb-missed ul { display: flex; flex-wrap: wrap; margin: 0.8rem -0.3rem 0; }
.eb-missed li { max-width: 100%; margin: 0.35rem; padding: 0.35rem 1.2rem; border-radius: 1rem; font-size: 1.9rem; font-weight: 800; line-height: 1.25; background: rgba(255,255,255,0.1); animation: eb-pop 0.35s both; }
.eb-missed p { font-size: 1.7rem; color: var(--eb-dim); margin-top: 0.8rem !important; }

/* Finale */
.eb-final { padding-bottom: 5.6rem; }
.eb-podium { display: flex; align-items: flex-end; justify-content: center; margin-top: 0.4rem; flex: 1; min-height: 0; }
.eb-step { display: flex; flex-direction: column; align-items: center; width: 24rem; margin: 0 1rem; animation: eb-rise 0.7s both; }
.eb-step.is-left { opacity: 0.6; }
.eb-step__sitter { position: relative; width: 9rem; height: 8.6rem; }
.eb-step__sitter .eb-av { position: absolute; left: 50%; top: 0.6rem; margin-left: -2.4rem; }
.eb-step.r1 .eb-av { box-shadow: 0 0 0 0.35rem var(--eb-gold), 0 0 2.4rem var(--eb-gold); }
.eb-step__name { font-size: 2.4rem; font-weight: 900; margin-top: 0.5rem; max-width: 24rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.eb-step__score { font-size: 1.9rem; color: var(--eb-dim); font-weight: 700; }
.eb-step__block { width: 100%; margin-top: 0.6rem; border-radius: 1.4rem 1.4rem 0 0; display: flex; align-items: flex-start; justify-content: center; padding-top: 0.6rem; font-size: 4rem; font-weight: 900; line-height: 1.1; color: #fff; background: linear-gradient(180deg, var(--c), rgba(47,26,58,0.9)); }
.eb-step.r1 .eb-step__block { height: 12rem; }
.eb-step.r2 .eb-step__block { height: 8.4rem; }
.eb-step.r3 .eb-step__block { height: 5.6rem; }
.eb-step.r1 { animation-delay: 0.6s; }
.eb-step.r2 { animation-delay: 0.3s; }
.eb-rest { display: flex; flex-wrap: wrap; justify-content: center; max-width: 100rem; margin-top: 0.8rem; flex: none; }
.eb-pill { display: flex; align-items: center; padding: 0.3rem 1.2rem 0.3rem 0.8rem; margin: 0.3rem 0.4rem; border-radius: 99rem; background: var(--eb-panel); box-shadow: inset 0 0 0 0.2rem var(--c); font-size: 1.7rem; font-weight: 700; }
.eb-pill > :not(:first-child) { margin-left: 0.7rem; }
.eb-pill .eb-av { width: 3rem; height: 3rem; font-size: 1.9rem; }
.eb-pill__name { max-width: 14rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.eb-pill__pts { color: var(--eb-dim); }
.eb-awards { display: flex; justify-content: center; margin-top: 1rem; flex: none; }
.eb-award { display: flex; align-items: center; width: 31rem; margin: 0 0.7rem; padding: 0.7rem 1.4rem; border-radius: 1.6rem; background: rgba(255,210,77,0.12); box-shadow: inset 0 0 0 0.2rem rgba(255,210,77,0.55); animation: eb-pop 0.5s both; }
.eb-award__icon { font-size: 3.2rem; margin-right: 1rem; flex: none; }
.eb-award__text { display: flex; flex-direction: column; min-width: 0; line-height: 1.2; }
.eb-award__text b { font-size: 1.6rem; color: var(--eb-gold); white-space: nowrap; }
.eb-award__who { font-size: 1.9rem; font-weight: 900; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.eb-award__text small { font-size: 1.5rem; color: var(--eb-dim); }
.eb-finalbar { width: 50rem; height: 0.8rem; border-radius: 1rem; background: rgba(255,255,255,0.08); overflow: hidden; margin-top: 1.2rem; flex: none; }
.eb-finalbar span { display: block; height: 100%; background: var(--eb-accent); transform-origin: left center; transition: transform 0.25s linear; }

@keyframes eb-pop { from { transform: scale(0.6); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes eb-zoom { from { transform: scale(0.4); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes eb-slide { from { transform: translateX(-3rem); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes eb-rise { from { transform: translateY(8rem); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes eb-wobble { 0%, 100% { transform: rotate(0); } 25% { transform: rotate(-7deg); } 75% { transform: rotate(7deg); } }
@keyframes eb-vanish { 0% { transform: none; opacity: 1; } 45% { transform: rotate(-14deg); opacity: 1; } 100% { transform: rotate(-80deg) translateY(4rem) scale(0.6); opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
  .eb-cat__title, .eb-bubble, .eb-seat.is-shaking .eb-seat__stage, .eb-seat.is-out .eb-chair, .eb-named__list li:first-child,
  .eb-row, .eb-missed li, .eb-step, .eb-award { animation-duration: 0.01ms; animation-delay: 0s !important; }
}
`;
