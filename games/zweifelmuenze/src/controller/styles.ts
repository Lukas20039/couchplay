// Stylesheet der Controller-View (Handy, Hochformat, px-basiert wie controller-pwa).
export const CONTROLLER_CSS = /* css */ `
.zm-ctl {
  --zm-dim: #b7c4bd;
  --zm-gold: #f2b632;
  --zm-good: #4fe08f;
  --zm-bad: #ff7b7b;
  flex: 1; display: flex; flex-direction: column; min-height: 0;
  color: var(--text, #f6fbf4); font-variant-numeric: tabular-nums;
}
.zm-ctl > :not(:first-child) { margin-top: 10px; }
.zm-ctl *, .zm-ctl *::before, .zm-ctl *::after { box-sizing: border-box; }
.zm-ctl h2, .zm-ctl p { margin: 0; }
.zm-top { display: flex; justify-content: space-between; font-weight: 800; color: var(--zm-dim); }
.zm-top span:last-child { color: #ffd980; }
.zm-msg { flex: 1; display: flex; align-items: center; justify-content: center; text-align: center; font-size: 1.25rem; font-weight: 700; padding: 0 12px; }
.zm-msg--big { font-size: 1.7rem; font-weight: 900; }
.zm-time { height: 8px; border-radius: 4px; background: rgba(255,255,255,0.12); overflow: hidden; flex: none; }
.zm-time span { display: block; height: 100%; background: var(--zm-gold); transform-origin: left center; }
@keyframes zm-drain { to { transform: scaleX(0); } }
.zm-q { font-size: 1.3rem; font-weight: 900; line-height: 1.25; }
.zm-small { font-size: 0.92rem; color: var(--zm-dim); }
.zm-note { padding: 8px 12px; border-radius: 12px; font-weight: 700; color: #ffe3a0; background: rgba(242,182,50,0.16); }
.zm-lead { font-weight: 800; color: var(--zm-gold); }

.zm-form { display: flex; flex-direction: column; }
.zm-form > :not(:first-child) { margin-top: 10px; }
.zm-form label { font-weight: 800; color: var(--zm-dim); }
.zm-input {
  width: 100%; margin: 0; padding: 14px 16px; border: 2px solid rgba(242,182,50,0.6); border-radius: 16px; outline: none;
  font: inherit; font-size: 1.35rem; font-weight: 800; color: #fff; background: rgba(0,0,0,0.3);
}
.zm-input:focus { border-color: var(--zm-gold); box-shadow: 0 0 0 3px rgba(242,182,50,0.3); }
.zm-input::placeholder { color: rgba(255,255,255,0.45); font-weight: 600; }
.zm-btn {
  min-height: 54px; margin: 0; padding: 8px 14px; border: 0; border-radius: 16px; font: inherit; font-size: 1.15rem; font-weight: 800; color: #fff;
  background: #1d4a3b; box-shadow: inset 0 -4px 0 rgba(0,0,0,0.25); cursor: pointer; touch-action: manipulation; flex: none;
}
.zm-btn:active:not(:disabled), .zm-big:active, .zm-pick:active:not(:disabled) { transform: scale(0.98); }
.zm-btn:disabled { opacity: 0.4; }
.zm-btn--gold, .zm-btn.is-on { color: #2b1c00; background: var(--zm-gold); }
.zm-btn.is-on { box-shadow: 0 0 0 3px #fff; }

.zm-locked {
  flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center;
  padding: 16px; border-radius: 20px; background: rgba(242,182,50,0.12); box-shadow: inset 0 0 0 2px var(--zm-gold);
}
.zm-locked--target { flex: none; padding: 20px 16px; }
.zm-locked span { font-weight: 800; color: #ffd980; }
.zm-locked strong { margin-top: 4px; font-size: 1.7rem; font-weight: 900; line-height: 1.2; word-break: break-word; }
.zm-locked small { margin-top: 12px; font-size: 1rem; color: var(--zm-dim); }
.zm-claims { display: grid; grid-gap: 10px; gap: 10px; }

.zm-picks { flex: 1; display: grid; grid-template-columns: 1fr 1fr; grid-auto-rows: minmax(56px, 1fr); grid-gap: 10px; gap: 10px; max-height: 420px; }
.zm-pick {
  display: flex; align-items: center; min-width: 0; margin: 0; padding: 6px 12px; border: 0; border-radius: 16px; font: inherit; color: #0c1613; background: var(--c); cursor: pointer; touch-action: manipulation;
}
.zm-pick:disabled { opacity: 0.5; }
.zm-pick span { font-size: 1.7rem; margin-right: 8px; }
.zm-pick b { min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.zm-says { font-size: 1.05rem; color: var(--zm-dim); }
.zm-says b { color: #fff; }
.zm-decide { flex: 1; display: grid; grid-template-rows: 3fr 2fr; grid-gap: 12px; gap: 12px; min-height: 230px; }
.zm-big {
  display: flex; flex-direction: column; align-items: center; justify-content: center; margin: 0; padding: 10px; border: 0; border-radius: 22px; font: inherit; color: #fff;
  background: #1d4a3b; box-shadow: inset 0 -5px 0 rgba(0,0,0,0.25); cursor: pointer; touch-action: manipulation;
}
.zm-big b { font-size: 1.5rem; font-weight: 900; }
.zm-big small { font-size: 1rem; opacity: 0.85; }
.zm-big--doubt { color: #2b1c00; background: var(--zm-gold); }
.zm-coin {
  display: flex; align-items: center; justify-content: center; width: 56px; height: 56px; margin-bottom: 6px; border-radius: 50%; font-size: 2rem; font-weight: 900; line-height: 1; color: #7a4d00;
  background: radial-gradient(circle at 35% 30%, #fff1bf, #ffd35c 60%, #d99a1e); box-shadow: inset 0 0 0 4px #c98a12;
}

.zm-result { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
.zm-result > strong { font-size: 1.9rem; font-weight: 900; }
.zm-result.is-good > strong { color: var(--zm-good); }
.zm-result.is-bad > strong { color: var(--zm-bad); }
.zm-result > span { margin-top: 12px; font-size: 1.1rem; color: var(--zm-dim); }
.zm-result > span b { color: #fff; }
.zm-result > .zm-line { font-weight: 800; color: #fff; }
.zm-result > .zm-gain { font-size: 2.2rem; font-weight: 900; color: #ffd980; }
.zm-result > .zm-gain.is-minus { color: var(--zm-bad); }
.zm-result > .zm-award { font-weight: 900; color: #ffd980; }
`;
