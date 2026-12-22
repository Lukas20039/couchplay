// Stylesheet der TV-View: Luftpost-Look (Nachtblau, Briefpapier, gestreifte Kante).
// Kompatibel mit alten Android-TV-WebViews (Chrome ≥ 64): kein Flexbox-gap, kein
// inset, kein aspect-ratio, kein clamp(). Animationen nur über transform/opacity.
export const TV_CSS = /* css */ `
.kp-tv {
  --kp-dim: #a9bad6;
  --kp-panel: #1c2b47;
  --kp-accent: #ff7a66;
  --kp-paper: #fff6e3;
  --kp-ink: #23304a;
  position: absolute; top: 0; left: 0; width: 100%; height: 100%; box-sizing: border-box; overflow: hidden;
  display: flex; flex-direction: column; padding: 2.4rem 3rem 2rem; color: #f5f8ff;
  background: linear-gradient(160deg, #14213a, #0d1526 70%); font-variant-numeric: tabular-nums;
}
.kp-tv::before {
  content: ""; position: absolute; top: 0; left: 0; width: 100%; height: 0.9rem;
  background: repeating-linear-gradient(115deg, #e2574c 0 3rem, #fff6e3 3rem 5rem, #3d6fb4 5rem 8rem, #fff6e3 8rem 10rem);
}
.kp-tv *, .kp-tv *::before, .kp-tv *::after { box-sizing: border-box; }
.kp-tv h1, .kp-tv p, .kp-tv ol, .kp-tv ul { margin: 0; }
.kp-tv ol, .kp-tv ul { list-style: none; padding: 0; }
.kp-avatar { width: 3.8rem; height: 3.8rem; flex: none; border-radius: 50%; background: var(--c); display: flex; align-items: center; justify-content: center; font-size: 2.3rem; }

.kp-center { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.kp-title { font-size: 4.6rem; font-weight: 900; text-align: center; }
.kp-sub { margin-top: 1.2rem !important; font-size: 2.2rem; font-weight: 700; color: var(--kp-dim); text-align: center; }
.kp-tv .kp-rules { margin-top: 2.6rem; padding-left: 2.6rem; max-width: 84rem; font-size: 2.1rem; list-style: decimal; }
.kp-rules li { margin-top: 0.9rem; }
.kp-starts { margin-top: 3rem !important; font-size: 2.2rem; color: var(--kp-dim); }
.kp-starts b { margin-left: 0.6rem; font-size: 3.2rem; color: var(--kp-accent); }
.kp-station { font-size: 2rem; font-weight: 800; color: var(--kp-accent); }

.kp-clock { display: flex; align-items: center; width: 62rem; margin-top: 2.6rem; }
.kp-clock__bar { flex: 1; height: 1.4rem; border-radius: 0.7rem; background: rgba(255,255,255,0.12); overflow: hidden; }
.kp-clock__bar span { display: block; height: 100%; background: var(--kp-accent); transform-origin: left center; transition: transform 0.25s linear; }
.kp-clock b { width: 6rem; text-align: right; font-size: 3.2rem; font-weight: 900; }
.kp-clock.is-hurry b { color: #ffd166; }

.kp-tv .kp-desk { margin-top: 3rem; width: 94rem; display: flex; flex-wrap: wrap; justify-content: center; }
.kp-desk li {
  width: 21.5rem; margin: 0.8rem; padding: 1rem 1.2rem; display: flex; align-items: center; border-radius: 1.2rem;
  background: var(--kp-panel); font-size: 1.9rem; transition: background 0.3s;
}
.kp-desk li b { flex: 1; min-width: 0; margin: 0 0.8rem 0 1rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.kp-desk li i { font-style: normal; }
.kp-desk li.is-done { background: #28603f; }
.kp-tv .is-left { opacity: 0.4; }

/* Zustellung */
.kp-letter { flex: 1; min-height: 0; display: flex; flex-direction: column; }
.kp-head { height: 5rem; flex: none; display: flex; align-items: center; }
.kp-head h1 { flex: 1; min-width: 0; margin-left: 1.2rem; font-size: 3rem; font-weight: 900; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.kp-head p { margin-left: 2rem; font-size: 1.9rem; font-weight: 700; color: var(--kp-dim); }
.kp-tv .kp-cards {
  flex: none; height: 43.5rem; margin-top: 1rem; display: grid; grid-gap: 1.2rem; justify-content: center;
  grid-template-rows: 21.1rem 21.1rem; grid-template-columns: repeat(3, 32rem);
}
.kp-tv .kp-cards--4 { grid-template-columns: repeat(4, 24.4rem); }
.kp-tv .kp-cards--2 { grid-template-columns: repeat(2, 40rem); }
.kp-tv .kp-cards.is-single { grid-template-rows: 36rem; align-content: center; }
.kp-card {
  position: relative; min-width: 0; min-height: 0; padding: 0.8rem 1.2rem 1rem; border-radius: 0.8rem; display: flex; flex-direction: column;
  background: var(--kp-paper); color: var(--kp-ink); box-shadow: inset 0 0.5rem 0 var(--c), 0 0.8rem 2rem rgba(0,0,0,0.35);
  animation: kp-post 0.55s cubic-bezier(.3,1.2,.5,1) both;
}
.kp-card__by { flex: none; height: 2.6rem; margin-top: 0.4rem !important; display: flex; align-items: center; font-size: 1.5rem; font-weight: 800; }
.kp-card__by b { width: 2.2rem; height: 2.2rem; flex: none; margin-right: 0.7rem; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: var(--kp-ink); color: var(--kp-paper); }
.kp-card__by span { min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.kp-card__text { flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; text-align: center; font-size: 2.3rem; font-weight: 800; line-height: 1.2; word-break: break-word; }
.kp-card__text.is-long { font-size: 1.9rem; }
.kp-card__text.is-empty { opacity: 0.5; }
.kp-card__pic { flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; }
.kp-card__pic canvas { display: block; width: 16.2rem; height: 16.2rem; background: #fff; border-radius: 0.5rem; }
.kp-cards.is-single .kp-card__pic canvas { width: 29.5rem; height: 29.5rem; }
.kp-stamp {
  position: absolute; right: 0.8rem; bottom: 0.8rem; padding: 0.5rem 1.2rem; border: 0.35rem solid #c5322b; border-radius: 0.8rem;
  background: rgba(255,246,227,0.92); color: #c5322b; font-size: 1.9rem; font-weight: 900; transform: rotate(-9deg); animation: kp-stamp 0.35s ease-in both;
}
.kp-foot { flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; font-size: 2.3rem; font-weight: 800; }
.kp-foot .kp-clock { width: 26rem; margin: 0 0 0 2.4rem; }

.kp-tv .kp-rank { margin-top: 2.6rem; width: 64rem; }
.kp-tv .kp-rank.is-grid { width: 104rem; display: grid; grid-template-columns: 1fr 1fr; grid-column-gap: 1.6rem; }
.kp-rank li { display: flex; align-items: center; margin-top: 0.9rem; padding: 0.9rem 1.8rem; border-radius: 1.2rem; background: var(--kp-panel); font-size: 2.3rem; font-weight: 800; }
.kp-rank li.is-first { background: var(--kp-paper); color: var(--kp-ink); }
.kp-rank em { width: 3.4rem; font-style: normal; opacity: 0.7; }
.kp-rank b { flex: 1; min-width: 0; margin: 0 1.2rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

@keyframes kp-post { from { transform: translateY(5rem) rotate(4deg); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes kp-stamp { from { transform: scale(2.2) rotate(6deg); opacity: 0; } to { transform: rotate(-9deg); opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .kp-card, .kp-stamp { animation: none; } }
`;
