// Stylesheet der Controller-View (Handy, Hochformat, px-basiert wie controller-pwa), ausgelegt bis 360×640.
// Die Rufknöpfe nehmen den freien Platz ein. Grid-gap ist auch in alten WebViews erlaubt, Flexbox-gap nicht.
export const CONTROLLER_CSS = /* css */ `
.dc-ctl {
  --dc-dim: #a9bcc9;
  --dc-up: #35c2a5;
  --dc-down: #ff9a5c;
  --dc-brass: #f4cf7a;
  --dc-panel: #1b2f43;
  flex: 1; display: flex; flex-direction: column; min-height: 0;
  color: var(--text, #f3f9ff); font-variant-numeric: tabular-nums;
}
.dc-ctl *, .dc-ctl *::before, .dc-ctl *::after { box-sizing: border-box; }
.dc-ctl h2, .dc-ctl p { margin: 0; }
.dc-ctl > :not(:first-child) { margin-top: 9px; }
.dc-top { display: flex; justify-content: space-between; font-weight: 800; color: var(--dc-dim); font-size: 0.95rem; }
.dc-msg { flex: 1; display: flex; align-items: center; justify-content: center; text-align: center; font-size: 1.25rem; font-weight: 700; padding: 0 12px; }
.dc-time { height: 6px; border-radius: 3px; background: rgba(255,255,255,0.1); overflow: hidden; flex: none; }
.dc-time span { display: block; height: 100%; background: var(--dc-brass); transform-origin: left center; }
@keyframes dc-drain { to { transform: scaleX(0); } }
.dc-q { font-size: 1.1rem; font-weight: 800; line-height: 1.25; text-align: center; }

.dc-pair { display: grid; grid-template-columns: 1fr 1fr; grid-gap: 8px; gap: 8px; flex: none; }
.dc-item {
  display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; min-height: 84px; padding: 8px 6px;
  border-radius: 14px; background: var(--dc-panel); line-height: 1.2; min-width: 0;
}
.dc-item--next { box-shadow: inset 0 0 0 2px var(--dc-brass); }
.dc-item small { font-size: 0.75rem; color: var(--dc-dim); }
.dc-item__label { font-size: 1rem; font-weight: 900; max-width: 100%; word-break: break-word; }
.dc-item__value { font-size: 1.15rem; font-weight: 900; color: var(--dc-brass); margin-top: 3px; white-space: nowrap; }

.dc-calls { flex: 1; display: flex; flex-direction: column; min-height: 164px; }
.dc-call {
  position: relative; flex: 1; min-height: 76px; display: flex; align-items: center; justify-content: center; margin: 0; padding: 8px 14px; border: 0; border-radius: 20px;
  font: inherit; cursor: pointer; touch-action: manipulation; user-select: none; -webkit-user-select: none;
}
.dc-call + .dc-call { margin-top: 10px; }
.dc-call--up { background: var(--dc-up); color: #04231d; box-shadow: inset 0 -6px 0 rgba(0,0,0,0.2); }
.dc-call--down { background: var(--dc-down); color: #331400; box-shadow: inset 0 -6px 0 rgba(0,0,0,0.2); }
.dc-call:not(:disabled):active { transform: scale(0.98); }
.dc-call:disabled { cursor: default; opacity: 0.25; }
.dc-call:disabled.is-chosen { opacity: 1; box-shadow: inset 0 0 0 5px #fff; }
.dc-call__arrow { font-size: 2.2rem; line-height: 1; margin-right: 16px; }
.dc-call__text { display: flex; flex-direction: column; align-items: flex-start; line-height: 1.1; }
.dc-call__text strong { font-size: 1.8rem; font-weight: 900; }
.dc-call__text small { font-size: 1rem; font-weight: 700; }
.dc-call__double { position: absolute; right: 16px; top: 12px; font-size: 1.3rem; font-weight: 900; }

.dc-double {
  flex: none; min-height: 54px; margin: 0; padding: 6px 12px; border: 0; border-radius: 16px; font: inherit; cursor: pointer; touch-action: manipulation;
  display: flex; flex-direction: column; align-items: center; justify-content: center; line-height: 1.2;
  color: var(--dc-brass); background: rgba(244,207,122,0.12); box-shadow: inset 0 0 0 2px rgba(244,207,122,0.6);
}
.dc-double strong { font-size: 1.05rem; font-weight: 900; }
.dc-double small { font-size: 0.8rem; opacity: 0.85; }
.dc-double.is-on { background: var(--dc-brass); color: #2b1d00; }
.dc-foot { flex: none; min-height: 54px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; font-size: 0.95rem; color: var(--dc-dim); }
.dc-foot b { color: var(--text, #f3f9ff); font-size: 1.05rem; }
.dc-streak { flex: none; text-align: center; font-size: 0.85rem; font-weight: 800; color: var(--dc-brass); }

.dc-center { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 0 10px; }
.dc-center > strong { font-size: 1.8rem; font-weight: 900; line-height: 1.2; }
.dc-center > span { margin-top: 10px; font-size: 1.1rem; color: var(--dc-dim); }
.dc-center > small { font-size: 0.95rem; color: var(--dc-dim); }
.dc-center > .dc-icon { font-size: 4rem; line-height: 1.2; margin: 0; }
.dc-center > .dc-gain { font-size: 2.6rem; font-weight: 900; color: var(--dc-brass); }
.dc-res { border-radius: 20px; }
.dc-res.is-right { background: rgba(53,194,165,0.18); }
.dc-res.is-right > strong { color: var(--dc-up); }
.dc-res.is-wrong { background: rgba(255,107,107,0.12); }
.dc-res.is-wrong > strong { color: #ff8f8f; }
@media (max-height: 680px) {
  .dc-ctl > :not(:first-child) { margin-top: 7px; }
  .dc-q { font-size: 1rem; }
  .dc-item { min-height: 72px; padding: 5px 6px; }
  .dc-item__label { font-size: 0.92rem; }
  .dc-calls { min-height: 134px; }
  .dc-call { min-height: 62px; }
  .dc-call__text strong { font-size: 1.5rem; }
  .dc-double, .dc-foot { min-height: 46px; }
}
`;
