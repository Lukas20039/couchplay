// Stylesheet der Controller-View (Handy, Hochformat, px-basiert wie controller-pwa).
export const CONTROLLER_CSS = /* css */ `
.bj-ctl {
  --bj-gold: #f2c65a;
  --bj-good: #5df0a0;
  --bj-bad: #ff8792;
  --bj-dim: #bcdccb;
  flex: 1; display: flex; flex-direction: column; min-height: 0; margin: -6px; padding: 14px; border-radius: 24px;
  color: #fff; background: radial-gradient(130% 70% at 50% 20%, #1b8c59, #0c5737 65%, #073d27);
  box-shadow: inset 0 0 0 2px rgba(242,198,90,0.5), inset 0 0 40px rgba(0,0,0,0.35);
  font-variant-numeric: tabular-nums;
}
.bj-ctl > :not(:first-child) { margin-top: 10px; }
.bj-ctl *, .bj-ctl *::before, .bj-ctl *::after { box-sizing: border-box; }
.bj-ctl p { margin: 0; }
.bj-top { display: flex; justify-content: space-between; white-space: nowrap; font-size: 0.95rem; font-weight: 800; color: var(--bj-dim); flex: none; }
.bj-top > span:last-child { color: var(--bj-gold); }
.bj-msg { flex: 1; display: flex; align-items: center; justify-content: center; text-align: center; padding: 0 12px; font-size: 1.25rem; font-weight: 700; }
.bj-msg--col, .bj-msg--done { flex-direction: column; }
.bj-msg small { margin-top: 8px; font-size: 1rem; font-weight: 600; color: var(--bj-dim); }
.bj-msg--col strong { margin-top: 12px; font-size: 1.4rem; }
.bj-time { flex: none; height: 8px; border-radius: 4px; background: rgba(0,0,0,0.3); overflow: hidden; }
.bj-time span { display: block; height: 100%; background: var(--bj-gold); transform-origin: left center; transition: transform 0.25s linear; }
.bj-time span.is-hurry { background: var(--bj-bad); }
.bj-note { padding: 8px 12px; border-radius: 12px; text-align: center; font-weight: 800; color: #2b2000; background: var(--bj-gold); }

/* Setzen */
.bj-spot { flex: 1; min-height: 130px; display: flex; flex-direction: column; align-items: center; justify-content: center; border-radius: 20px; border: 2px dashed rgba(255,255,255,0.35); }
.bj-spot > span { font-weight: 800; color: var(--bj-dim); }
.bj-spot > strong { font-size: 2.2rem; font-weight: 900; line-height: 1.15; color: var(--bj-gold); }
.bj-spot__stack { display: flex; align-items: flex-end; justify-content: center; width: 90px; height: 64px; }
.bj-stack { display: block; max-height: 100%; }
.bj-chips { display: grid; grid-template-columns: repeat(4, 1fr); grid-gap: 8px; gap: 8px; flex: none; max-width: 360px; width: 100%; align-self: center; }
.bj-chipbtn { margin: 0; padding: 0; border: 0; background: none; cursor: pointer; touch-action: manipulation; }
.bj-chipbtn:active:not(:disabled) { transform: translateY(-4px) scale(1.05); }
.bj-chipbtn:disabled { opacity: 0.35; }
.bj-chip { display: block; width: 100%; }
.bj-row { display: flex; flex: none; }
.bj-btn {
  min-height: 48px; margin: 0; padding: 8px 10px; border: 0; border-radius: 16px; font: inherit; font-size: 1rem; font-weight: 800; line-height: 1.2; color: #fff;
  background: rgba(0,0,0,0.35); box-shadow: inset 0 -4px 0 rgba(0,0,0,0.25); cursor: pointer; touch-action: manipulation; flex: none;
}
.bj-row > .bj-btn { flex: 1 1 auto; min-width: 0; padding: 8px 6px; }
.bj-row > .bj-btn + .bj-btn { margin-left: 8px; }
.bj-btn:active:not(:disabled) { transform: scale(0.98); }
.bj-btn:disabled { opacity: 0.45; }
.bj-btn--main { min-height: 56px; font-size: 1.2rem; color: #2b2000; background: var(--bj-gold); }
.bj-link { flex: none; min-height: 40px; padding: 4px; border: 0; background: none; font: inherit; font-weight: 700; color: var(--bj-dim); text-decoration: underline; cursor: pointer; }

/* Hand */
.bj-fan { display: flex; }
.bj-card { display: block; flex: none; animation: bj-in 0.3s cubic-bezier(.2,.8,.3,1) both; }
.bj-card__svg { display: block; width: 100%; height: 100%; border-radius: 9% / 6.4%; box-shadow: 0 2px 6px rgba(0,0,0,0.4); font-family: Georgia, "Noto Serif", serif; }
@keyframes bj-in { from { transform: translateY(-40px) rotate(8deg); opacity: 0; } to { transform: none; opacity: 1; } }
.bj-house { flex: none; display: flex; align-items: center; justify-content: center; font-weight: 800; color: var(--bj-dim); }
.bj-house .bj-fan { margin: 0 12px; }
.bj-house b { font-size: 1.3rem; color: #fff; }
.bj-hands { flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; }
.bj-hand { display: flex; flex-direction: column; align-items: center; padding: 8px 10px; border-radius: 18px; }
.bj-hands.is-split .bj-hand { flex: 1; min-width: 0; padding: 8px 4px; border: 2px solid transparent; }
.bj-hands.is-split .bj-hand.is-active { border-color: var(--bj-gold); background: rgba(0,0,0,0.2); }
.bj-hand__head { display: flex; align-items: center; margin-bottom: 8px; font-weight: 800; color: var(--bj-dim); }
.bj-hand__head b { margin-left: 10px; padding: 1px 12px; border-radius: 99px; font-size: 1.3rem; font-weight: 900; color: #10241a; background: #fff; white-space: nowrap; }
.bj-hands.is-split .bj-hand__head b { margin-left: 6px; padding: 1px 8px; font-size: 1.05rem; }
.bj-hand.is-bust .bj-hand__head b { color: #fff; background: #c22a40; }
.bj-hand.is-bust .bj-fan { opacity: 0.6; }
.bj-hand__bet { margin-top: 8px; font-weight: 800; color: var(--bj-gold); }
.bj-actions { flex: none; display: grid; grid-template-columns: 1fr 1fr; grid-gap: 10px; gap: 10px; }
.bj-act { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 68px; }
.bj-act b { font-size: 1.25rem; }
.bj-act small { margin-top: 2px; font-size: 0.8rem; font-weight: 600; opacity: 0.85; }
.bj-act.is-hit { color: #06251a; background: var(--bj-good); }
.bj-act.is-stand { background: #c22a40; }
.bj-act.is-double { color: #2b2000; background: var(--bj-gold); }
.bj-act.is-split { background: #6a3fc0; }
.bj-msg--done { flex: none; min-height: 110px; }

/* Ergebnis */
.bj-result { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
.bj-result > * + * { margin-top: 10px; }
.bj-result > strong { font-size: 1.9rem; font-weight: 900; }
.bj-result.is-good > strong, .bj-result.is-good > .bj-gain { color: var(--bj-good); }
.bj-result.is-bad > strong, .bj-result.is-bad > .bj-gain { color: var(--bj-bad); }
.bj-result > span { font-size: 1.05rem; }
.bj-result > .bj-gain { font-size: 2.6rem; font-weight: 900; line-height: 1.1; color: var(--bj-gold); }
.bj-result > .bj-award { font-weight: 900; color: var(--bj-gold); }
.bj-result > .bj-hands { flex: none; width: 100%; }

@media (max-height: 660px) {
  .bj-ctl { padding: 10px; }
  .bj-ctl > :not(:first-child) { margin-top: 7px; }
  .bj-spot { min-height: 104px; }
  .bj-spot__stack { height: 44px; width: 70px; }
  .bj-spot > strong { font-size: 1.7rem; }
  .bj-chips { max-width: 270px; }
  .bj-btn { min-height: 42px; }
  .bj-btn--main { min-height: 48px; }
  .bj-link { min-height: 34px; }
  .bj-act { min-height: 54px; }
  .bj-act b { font-size: 1.1rem; }
  .bj-hand { padding: 2px 8px; }
  .bj-hand__head { margin-bottom: 5px; }
  .bj-hand__bet { margin-top: 4px; }
  .bj-msg--done { min-height: 80px; }
}
@media (prefers-reduced-motion: reduce) {
  .bj-card { animation-duration: 0.01ms; }
}
`;
