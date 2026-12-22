// Stylesheet der Controller-View (Handy, Hochformat, px-basiert wie controller-pwa).
// Alles Wichtige steht oben, damit es auch bei offener System-Tastatur sichtbar bleibt.
// Rechts unten schwebt in überspringbaren Phasen der „Weiter“-Knopf der App (nur Host).
export const CONTROLLER_CSS = /* css */ `
.eb-ctl {
  --eb-dim: #c9b4cf;
  --eb-accent: #ff6ba6;
  --eb-gold: #ffd24d;
  --eb-good: #3ddc84;
  --eb-bad: #ff5a5f;
  flex: 1; display: flex; flex-direction: column; min-height: 0;
  color: var(--text, #fdf5ff); font-variant-numeric: tabular-nums;
}
.eb-ctl > :not(:first-child) { margin-top: 10px; }
.eb-ctl *, .eb-ctl *::before, .eb-ctl *::after { box-sizing: border-box; }
.eb-ctl h2, .eb-ctl p { margin: 0; }
.eb-top { display: flex; justify-content: space-between; font-weight: 800; color: var(--eb-dim); }
.eb-msg { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; font-size: 1.2rem; font-weight: 700; padding: 0 12px; }
.eb-msg__icon { font-size: 3.4rem; margin-bottom: 12px; }
.eb-cat small { display: block; font-size: 0.85rem; font-weight: 700; color: var(--eb-dim); }
.eb-cat h2 { font-size: 1.35rem; font-weight: 900; line-height: 1.2; }

.eb-status { display: flex; align-items: center; justify-content: space-between; min-height: 52px; padding: 8px 14px; border-radius: 14px; font-size: 1.05rem; font-weight: 800; line-height: 1.2; background: rgba(255,255,255,0.07); }
.eb-status b { font-size: 1.5rem; font-weight: 900; margin-left: 12px; }
.eb-status b.is-hurry { color: var(--eb-bad); }
.eb-status.is-next { color: var(--eb-gold); }
.eb-status.is-mine { color: #2b0718; background: var(--eb-accent); animation: eb-ctl-pop 0.35s both; }
.eb-status.is-mine b.is-hurry { color: #2b0718; animation: eb-ctl-beat 0.5s infinite alternate; }
.eb-time { height: 8px; border-radius: 4px; background: rgba(255,255,255,0.1); overflow: hidden; flex: none; }
.eb-time span { display: block; height: 100%; background: var(--eb-accent); transform-origin: left center; }
@keyframes eb-drain { to { transform: scaleX(0); } }

.eb-form { display: flex; }
.eb-input { flex: 1; min-width: 0; width: 100%; margin: 0; padding: 12px 14px; border: 2px solid rgba(255,255,255,0.22); border-radius: 14px; outline: none; font: inherit; font-size: 1.25rem; font-weight: 800; color: #fff; background: rgba(0,0,0,0.3); }
.eb-ctl.is-mine .eb-input { border-color: var(--eb-accent); }
.eb-input:focus { box-shadow: 0 0 0 3px rgba(255,107,166,0.25); }
.eb-input::placeholder { color: rgba(255,255,255,0.4); font-weight: 600; }
.eb-send { flex: none; min-height: 54px; margin: 0 0 0 8px; padding: 0 18px; border: 0; border-radius: 14px; font: inherit; font-size: 1.1rem; font-weight: 900; color: #2b0718; background: var(--eb-accent); cursor: pointer; touch-action: manipulation; }
.eb-send:disabled { opacity: 0.35; }
.eb-fb { min-height: 24px; font-weight: 800; line-height: 1.3; overflow-wrap: break-word; }
.eb-fb.is-good { color: var(--eb-good); animation: eb-ctl-pop 0.3s both; }
.eb-fb.is-warn { color: var(--eb-gold); animation: eb-ctl-shake 0.35s; }
.eb-fb.is-bad { color: #ff8f92; }

.eb-actions { display: flex; flex-direction: column; }
.eb-actions > :not(:first-child) { margin-top: 8px; }
.eb-btn { min-height: 48px; width: 100%; margin: 0; padding: 6px 14px; border: 0; border-radius: 14px; font: inherit; font-weight: 800; color: #fff; background: rgba(255,255,255,0.12); cursor: pointer; touch-action: manipulation; }
.eb-btn.is-joker { color: #2a1200; background: var(--eb-gold); }
.eb-btn.is-danger { background: #c22f3c; }
.eb-pass__head { display: flex; align-items: center; justify-content: space-between; font-weight: 800; color: var(--eb-gold); }
.eb-pass__head .eb-btn { width: auto; min-height: 44px; margin-left: 10px; white-space: nowrap; }
.eb-targets { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); grid-gap: 8px; gap: 8px; margin: 8px 0; }
.eb-target { display: flex; align-items: center; min-width: 0; min-height: 44px; margin: 0; padding: 4px 10px; border: 2px solid var(--c); border-radius: 14px; font: inherit; font-weight: 800; color: #fff; background: rgba(0,0,0,0.3); cursor: pointer; touch-action: manipulation; }
.eb-target > :not(:first-child) { margin-left: 6px; }
.eb-target__name { flex: 1; min-width: 0; text-align: left; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.eb-target small { color: var(--eb-bad); }

.eb-foot { display: flex; align-items: center; }
.eb-foot > :not(:first-child) { margin-left: 12px; }
.eb-lives { flex: none; font-size: 1.4rem; line-height: 1; color: var(--eb-bad); }
.eb-lives .is-lost { color: rgba(255,255,255,0.2); }
.eb-last { min-width: 0; font-size: 0.95rem; color: var(--eb-dim); overflow-wrap: break-word; }

.eb-result { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding-bottom: 60px; }
.eb-result > strong { font-size: 1.7rem; font-weight: 900; line-height: 1.2; }
.eb-result.is-good > strong { color: var(--eb-good); }
.eb-result > span, .eb-result > p { margin-top: 10px; font-size: 1.05rem; color: var(--eb-dim); }
.eb-result > .eb-gain { font-size: 2.2rem; font-weight: 900; color: var(--eb-gold); }
.eb-result > .eb-award { font-weight: 900; color: var(--eb-gold); }
@keyframes eb-ctl-pop { from { transform: scale(0.92); opacity: 0.4; } to { transform: none; opacity: 1; } }
@keyframes eb-ctl-beat { to { transform: scale(1.25); } }
@keyframes eb-ctl-shake { 25% { transform: translateX(-5px); } 75% { transform: translateX(5px); } }
`;
