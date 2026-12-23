// Stylesheet der Controller-View (Handy, Hochformat, px-basiert wie controller-pwa).
export const CONTROLLER_CSS = /* css */ `
.lp-ctl {
  --lp-dim: #aab6d6;
  --lp-light: #4de1ff;
  --lp-warm: #ffd866;
  --lp-good: #4fe08f;
  --lp-bad: #ff8792;
  flex: 1; display: flex; flex-direction: column; min-height: 0;
  color: var(--text, #f3f7ff); font-variant-numeric: tabular-nums;
}
.lp-ctl > :not(:first-child) { margin-top: 10px; }
.lp-ctl *, .lp-ctl *::before, .lp-ctl *::after { box-sizing: border-box; }
.lp-ctl h2, .lp-ctl p { margin: 0; }
.lp-top { white-space: nowrap; font-size: 0.95rem; display: flex; align-items: center; justify-content: space-between; font-weight: 800; color: var(--lp-dim); }
.lp-top > span:first-child { color: var(--lp-light); }
.lp-top > span:last-child { color: var(--lp-warm); }
.lp-lives { display: flex; align-items: center; }
.lp-lives i { width: 12px; height: 12px; margin: 0 3px; border-radius: 50%; background: rgba(255,255,255,0.18); }
.lp-lives i.is-on { background: var(--lp-warm); box-shadow: 0 0 8px rgba(255,216,102,0.8); }
.lp-msg { flex: 1; display: flex; align-items: center; justify-content: center; text-align: center; font-size: 1.25rem; font-weight: 700; padding: 0 12px; }
.lp-msg--step { flex-direction: column; color: var(--lp-dim); }
.lp-msg--step strong { font-size: 5rem; font-weight: 900; line-height: 1.1; color: #fff; text-shadow: 0 0 30px rgba(77,225,255,0.8); }
.lp-msg--step small { margin-top: 12px; font-size: 1rem; }
.lp-time { height: 8px; border-radius: 4px; background: rgba(255,255,255,0.12); overflow: hidden; flex: none; }
.lp-time span { display: block; height: 100%; background: var(--lp-light); transform-origin: left center; }
@keyframes lp-drain { to { transform: scaleX(0); } }
.lp-q { font-size: 1.15rem; font-weight: 800; line-height: 1.3; }
.lp-q.is-long { font-size: 1rem; line-height: 1.35; }

.lp-visual { flex: none; display: flex; justify-content: center; padding: 10px; border-radius: 16px; background: rgba(6,11,30,0.6); box-shadow: inset 0 0 0 1px rgba(77,225,255,0.35); font-size: 1.35rem; overflow: hidden; }
.lp-lines { font-size: 0.8em; font-weight: 800; line-height: 1.35; white-space: pre-wrap; }
.lp-grid__row { display: flex; justify-content: center; }
.lp-grid__row span { display: flex; align-items: center; justify-content: center; min-width: 1.5em; height: 1.4em; padding: 0 0.12em; font-weight: 900; line-height: 1; }
.lp-grid.is-wide { font-size: 0.95em; }
.lp-grid.is-wide .lp-grid__row span { min-width: 1.2em; }
.lp-grid__row span.is-gap { color: #06202a; background: var(--lp-warm); border-radius: 0.2em; }
.lp-fig { display: block; }
.lp-fig line, .lp-fig circle { fill: none; stroke: #f3f7ff; stroke-width: 2.4; stroke-linecap: round; }
.lp-fig text { fill: #f3f7ff; font-size: 13px; font-weight: 800; text-anchor: middle; }

.lp-choices { display: grid; grid-gap: 8px; gap: 8px; }
.lp-choices.is-pairs { grid-template-columns: 1fr 1fr; }
.lp-form { display: flex; flex-direction: column; }
.lp-form > :not(:first-child) { margin-top: 10px; }
.lp-input {
  width: 100%; margin: 0; padding: 12px 16px; border: 2px solid rgba(77,225,255,0.6); border-radius: 16px; outline: none;
  font: inherit; font-size: 1.35rem; font-weight: 800; color: #fff; background: rgba(0,0,0,0.3);
}
.lp-input:focus { border-color: var(--lp-light); box-shadow: 0 0 0 3px rgba(77,225,255,0.3); }
.lp-input::placeholder { color: rgba(255,255,255,0.45); font-weight: 600; }
.lp-btn {
  min-height: 48px; margin: 0; padding: 8px 14px; border: 0; border-radius: 16px; font: inherit; font-size: 1.1rem; font-weight: 800; line-height: 1.2; color: #fff;
  background: #223468; box-shadow: inset 0 -4px 0 rgba(0,0,0,0.25); cursor: pointer; touch-action: manipulation; flex: none;
}
.lp-btn:active:not(:disabled) { transform: scale(0.98); }
.lp-btn:disabled { opacity: 0.4; }
.lp-btn--main { color: #06202a; background: var(--lp-light); }
.lp-btn--joker { display: flex; flex-direction: column; align-items: center; justify-content: center; color: var(--lp-warm); background: rgba(255,216,102,0.12); box-shadow: inset 0 0 0 2px rgba(255,216,102,0.5); }
.lp-btn--joker small { font-size: 0.85rem; font-weight: 600; opacity: 0.85; }

.lp-locked {
  flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center;
  padding: 14px; border-radius: 20px; background: rgba(77,225,255,0.1); box-shadow: inset 0 0 0 2px var(--lp-light);
}
.lp-locked span { font-weight: 800; color: var(--lp-dim); }
.lp-locked strong { margin-top: 4px; font-size: 1.7rem; font-weight: 900; line-height: 1.2; word-break: break-word; }
.lp-locked small { margin-top: 10px; font-size: 1rem; color: var(--lp-dim); }

.lp-result { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
.lp-result > strong { font-size: 1.9rem; font-weight: 900; }
.lp-result.is-good > strong { color: var(--lp-good); }
.lp-result.is-bad > strong { color: var(--lp-bad); }
.lp-result > span { margin-top: 10px; font-size: 1.05rem; color: var(--lp-dim); }
.lp-result > span b { font-size: 1.3rem; color: #fff; }
.lp-result > .lp-why { font-weight: 600; line-height: 1.4; color: #fff; }
.lp-result > .lp-line { font-weight: 800; color: #fff; }
.lp-result > .lp-line.is-bad { color: var(--lp-bad); }
.lp-result > .lp-gain { font-size: 2.2rem; font-weight: 900; color: var(--lp-warm); }
.lp-result > .lp-award { font-weight: 900; color: var(--lp-warm); }

/* Kleine Handys: alles enger, damit Rätsel, Antworten und Joker ohne Scrollen passen. */
@media (max-height: 660px) {
  .lp-ctl > :not(:first-child) { margin-top: 7px; }
  .lp-visual { padding: 6px; font-size: 1.1rem; }
  .lp-q { font-size: 1.05rem; line-height: 1.25; }
  .lp-q.is-long { font-size: 0.92rem; line-height: 1.3; }
  .lp-choices { grid-gap: 6px; gap: 6px; }
  .lp-btn { min-height: 42px; padding: 6px 10px; font-size: 1rem; }
}
@media (max-width: 340px) {
  .lp-visual { font-size: 1rem; }
}
`;
