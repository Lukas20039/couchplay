// Stylesheet der Controller-View (Handy, Hochformat, px-basiert wie controller-pwa).
export const CONTROLLER_CSS = /* css */ `
.kp-ctl {
  --kp-dim: #a9bad6;
  --kp-accent: #ff7a66;
  --kp-paper: #fff6e3;
  --kp-ink: #23304a;
  flex: 1; display: flex; flex-direction: column; min-height: 0;
  color: var(--text, #f8f4ff); font-variant-numeric: tabular-nums;
}
.kp-ctl *, .kp-ctl *::before, .kp-ctl *::after { box-sizing: border-box; }
.kp-ctl p { margin: 0; }
.kp-ctl > :not(:first-child) { margin-top: 10px; }
.kp-top { display: flex; justify-content: space-between; font-weight: 800; color: var(--kp-dim); }
.kp-time { height: 8px; flex: none; border-radius: 4px; background: rgba(255,255,255,0.1); overflow: hidden; }
.kp-time span { display: block; height: 100%; background: var(--kp-accent); transform-origin: left center; }
@keyframes kp-drain { to { transform: scaleX(0); } }
.kp-lead { font-weight: 800; font-size: 1.1rem; }
.kp-main {
  flex: none; width: 100%; min-height: 52px; margin: 0; border: 0; border-radius: 16px; font: inherit; font-weight: 900; font-size: 1.15rem;
  background: var(--kp-accent); color: #2b0d07; cursor: pointer;
}
.kp-main:disabled { opacity: 0.4; }
.kp-task { flex: 1; display: flex; flex-direction: column; min-height: 0; }
.kp-task > :not(:first-child) { margin-top: 10px; }

/* Schreiben und Beschreiben: Briefbogen */
.kp-paper { position: relative; padding: 14px; border-radius: 14px; background: var(--kp-paper); color: var(--kp-ink); }
.kp-paper::before {
  content: ""; display: block; height: 8px; margin: -14px -14px 10px; border-radius: 14px 14px 0 0;
  background: repeating-linear-gradient(115deg, #e2574c 0 14px, #fff6e3 14px 24px, #3d6fb4 24px 38px, #fff6e3 38px 48px);
}
.kp-text {
  display: block; width: 100%; height: 92px; padding: 0; border: 0; outline: none; resize: none; background: transparent; color: inherit;
  font: inherit; font-size: 1.25rem; font-weight: 700; line-height: 1.35;
}
.kp-text::placeholder { color: rgba(35,48,74,0.45); }
.kp-paper small { display: block; text-align: right; font-weight: 700; opacity: 0.65; }
.kp-idea {
  flex: none; align-self: center; min-height: 44px; margin-bottom: 0; padding: 0 18px; border: 2px solid var(--line, #34304d); border-radius: 22px;
  background: transparent; color: inherit; font: inherit; font-weight: 800; cursor: pointer;
}
.kp-look { flex: 1 1 0; min-height: 120px; display: flex; align-items: center; justify-content: center; }
.kp-look canvas { display: block; background: #fff; border-radius: 14px; box-shadow: 0 6px 20px rgba(0,0,0,0.35); }
.kp-empty { padding: 28px 18px; border: 3px dashed rgba(255,255,255,0.3); border-radius: 16px; text-align: center; font-weight: 800; font-size: 1.1rem; }

/* Zeichnen */
.kp-draw { -webkit-user-select: none; user-select: none; }
.kp-draw > :not(:first-child) { margin-top: 8px; }
.kp-order { padding: 8px 12px; border-radius: 12px; background: var(--kp-paper); color: var(--kp-ink); font-weight: 800; font-size: 1.05rem; line-height: 1.25; word-wrap: break-word; }
.kp-pad-wrap { position: relative; flex: 1 1 0; min-height: 120px; display: flex; align-items: center; justify-content: center; }
.kp-pad {
  display: block; background: #fff; border-radius: 14px; touch-action: none; -ms-touch-action: none;
  -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent; box-shadow: 0 6px 20px rgba(0,0,0,0.35);
}
.kp-pad.is-locked { opacity: 0.6; }
.kp-pad-lock {
  position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); padding: 10px 18px; border-radius: 14px;
  background: rgba(15,14,23,0.85); font-size: 1.3rem; font-weight: 900; pointer-events: none;
}
.kp-full { text-align: center; font-weight: 800; color: #ff8c8c; font-size: 0.95rem; }
.kp-tools { flex: none; padding-bottom: 2px; }
.kp-tools[aria-disabled="true"] { opacity: 0.5; pointer-events: none; }
.kp-tools__row { display: flex; align-items: center; justify-content: space-between; }
.kp-tools__row + .kp-tools__row { margin-top: 8px; }
.kp-swatch {
  width: 30px; height: 30px; flex: none; padding: 0; margin: 0; border: 0; border-radius: 50%; background: var(--sw);
  box-shadow: inset 0 0 0 2px rgba(255,255,255,0.25); cursor: pointer; font-size: 1rem; line-height: 1;
}
.kp-swatch.is-on { box-shadow: 0 0 0 2px var(--bg, #0f0e17), 0 0 0 4px #fff; }
.kp-swatch--more { background: var(--sw); display: flex; align-items: center; justify-content: center; color: #fff; font-size: 0.8rem; text-shadow: 0 0 3px #000; }
.kp-swatch--more.is-open { box-shadow: 0 0 0 2px var(--bg, #0f0e17), 0 0 0 4px var(--kp-accent); }
.kp-palette {
  position: absolute; left: 50%; bottom: 8px; transform: translateX(-50%); z-index: 2; padding: 12px; border-radius: 18px;
  width: 100%; max-width: 344px; display: grid; grid-template-columns: repeat(8, 1fr); gap: 10px; background: rgba(15,14,23,0.94);
  box-shadow: 0 10px 30px rgba(0,0,0,0.5);
}
.kp-palette .kp-swatch { width: 100%; height: 0; padding-top: 100%; }
.kp-size, .kp-tool {
  height: 42px; margin: 0; border: 0; border-radius: 12px; background: var(--raised, #25223a); color: inherit; font: inherit;
  font-weight: 800; font-size: 0.85rem; display: flex; align-items: center; justify-content: center; cursor: pointer;
}
.kp-size { width: 34px; flex: none; }
.kp-size span { display: block; flex: none; border-radius: 50%; box-shadow: 0 0 0 1px rgba(255,255,255,0.4); }
.kp-size.is-on { box-shadow: inset 0 0 0 3px var(--kp-accent); }
.kp-tool { flex: 1; min-width: 0; margin-left: 6px; padding: 0 2px; flex-direction: column; white-space: nowrap; overflow: hidden; line-height: 1.1; }
.kp-tool span { font-size: 1.15rem; }
.kp-tool small { font-size: 0.66rem; font-weight: 800; letter-spacing: -0.02em; }
.kp-tool--danger { color: #ff8c8c; }
.kp-tool--pick:first-child { margin-left: 0; }
.kp-tool--pick.is-on { box-shadow: inset 0 0 0 3px var(--kp-accent); color: var(--kp-accent); }
.kp-size + .kp-tool { margin-left: 8px; }
.kp-tool:disabled { opacity: 0.5; }
@media (max-width: 370px) {
  .kp-tool small { display: none; }
  .kp-tool span { font-size: 1.3rem; }
  .kp-size { width: 30px; }
  .kp-palette { gap: 7px; padding: 10px; }
  .kp-tools__row > .kp-swatch { width: 26px; height: 26px; }
}

/* Warten, Zustellung, Ende */
.kp-msg { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 0 12px; }
.kp-msg strong { font-size: 1.7rem; font-weight: 900; }
.kp-msg span { margin-top: 8px; font-size: 1.1rem; font-weight: 700; color: var(--kp-dim); }
.kp-msg i { font-style: normal; font-size: 4rem; animation: kp-drop 0.5s cubic-bezier(.3,1.4,.5,1) both; }
.kp-msg.is-good strong { color: var(--kp-accent); }
@keyframes kp-drop { from { transform: translateY(-40px) rotate(-12deg); opacity: 0; } to { transform: none; opacity: 1; } }

/* Stempeln */
.kp-options { flex: 1 1 0; min-height: 0; overflow: auto; }
.kp-option {
  display: flex; align-items: center; width: 100%; min-height: 60px; margin: 0; padding: 8px 14px; border: 0; border-radius: 14px;
  background: var(--raised, #25223a); color: inherit; font: inherit; text-align: left; cursor: pointer;
}
.kp-option + .kp-option { margin-top: 8px; }
.kp-option:active { transform: scale(0.98); }
.kp-option > b {
  flex: none; width: 36px; height: 36px; margin-right: 12px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
  background: var(--kp-accent); color: #2b0d07; font-weight: 900;
}
.kp-option span { min-width: 0; font-weight: 800; word-wrap: break-word; }
.kp-option small { display: block; color: var(--kp-dim); font-weight: 700; }
@media (prefers-reduced-motion: reduce) { .kp-msg i { animation: none; } }
`;
