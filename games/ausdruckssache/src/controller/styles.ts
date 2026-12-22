// Stylesheet der Controller-View (Handy, Hochformat, px-basiert wie controller-pwa).
export const CONTROLLER_CSS = /* css */ `
.as-ctl {
  --as-dim: #b4bfdc;
  --as-accent: #5aa9ff;
  --as-gold: #ffd37a;
  position: relative; flex: 1; display: flex; flex-direction: column; min-height: 0;
  color: var(--text, #f5f7ff); font-variant-numeric: tabular-nums;
}
.as-ctl *, .as-ctl *::before, .as-ctl *::after { box-sizing: border-box; }
.as-ctl p, .as-ctl ul { margin: 0; padding: 0; }
.as-ctl ul { list-style: none; }
.as-ctl button { font: inherit; cursor: pointer; }
.as-top { display: flex; justify-content: space-between; align-items: center; font-weight: 800; font-size: 0.9rem; color: var(--as-dim); white-space: nowrap; }
.as-teamtag { padding: 2px 10px; border-radius: 12px; background: var(--c); color: #0d1122; font-weight: 900; }
.as-msg, .as-mid { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 0 8px; }
.as-msg { font-size: 1.2rem; font-weight: 700; }
.as-mid > * + * { margin-top: 14px !important; }
.as-huge { font-size: 2.4rem; font-weight: 900; line-height: 1.1; }
.as-lead { font-size: 1.25rem; font-weight: 800; text-align: center; line-height: 1.3; }
.as-how { font-size: 1.02rem; font-weight: 600; color: var(--as-dim); text-align: center; }
.as-gain { font-size: 2rem; font-weight: 900; color: var(--as-gold); }
.as-tally { padding: 8px 16px !important; border-radius: 14px; background: var(--raised, #25223a); font-weight: 800; }
.as-face { width: 92px; height: 92px; border-radius: 50%; background: var(--c); display: flex; align-items: center; justify-content: center; font-size: 3.4rem; }
.as-countdown { font-size: 3rem; font-weight: 900; color: var(--as-gold); line-height: 1; }
.as-kindtag { padding: 4px 14px; border-radius: 16px; background: var(--as-accent); color: #06152b; font-weight: 900; white-space: nowrap; }
.as-time { height: 8px; flex: none; margin-top: 10px; border-radius: 4px; background: rgba(255,255,255,0.1); overflow: hidden; }
.as-time span { display: block; height: 100%; background: var(--as-gold); transform-origin: left center; }
@keyframes as-drain { to { transform: scaleX(0); } }

/* Schwierigkeit wählen */
.as-onstage { display: flex; align-items: center; justify-content: space-between; margin: 14px 0 10px; }
.as-onstage strong { font-size: 1.6rem; font-weight: 900; }
.as-ctl--choose > .as-how { text-align: left; }
.as-ctl--choose > .as-lead { margin-top: 14px; }
.as-levels { flex: 1; display: flex; flex-direction: column; margin-top: 10px; }
.as-level {
  flex: 1; min-height: 64px; max-height: 120px; margin: 0; padding: 8px 20px; border: 0; border-radius: 18px;
  display: flex; align-items: center; justify-content: space-between; color: #0d1122; box-shadow: inset 0 -5px 0 rgba(0,0,0,0.2);
}
.as-level + .as-level { margin-top: 10px; }
.as-level--1 { background: #57e39a; }
.as-level--2 { background: var(--as-gold); }
.as-level--3 { background: #ff8c7a; }
.as-level strong { font-size: 1.5rem; font-weight: 900; }
.as-level span { font-weight: 800; }
.as-level:disabled { opacity: 0.4; }
.as-level.is-on { opacity: 1; box-shadow: 0 0 0 4px #fff; }

/* Auftritt */
.as-perform { flex: 1; min-height: 0; display: flex; flex-direction: column; }
.as-perform > * + * { margin-top: 10px !important; }
.as-perform.is-drawing { -webkit-user-select: none; user-select: none; }
.as-perform.is-drawing > * + * { margin-top: 6px !important; }
.as-status { display: flex; justify-content: space-between; font-weight: 800; color: var(--as-dim); }
.as-card { flex: none; padding: 18px 14px; border-radius: 18px; background: #f7f1e1; color: #1b1524; text-align: center; animation: as-in 0.22s ease-out both; }
.as-card > strong { display: block; font-size: 2rem; font-weight: 900; line-height: 1.12; word-wrap: break-word; }
.as-card > strong.is-long { font-size: 1.6rem; }
.as-card > strong.is-tiny { font-size: 1.25rem; }
.is-drawing .as-card { padding: 6px 10px; }
.is-drawing .as-card > strong { font-size: 1.35rem; }
.is-drawing .as-card > strong.is-long, .is-drawing .as-card > strong.is-tiny { font-size: 1.1rem; }
@keyframes as-in { from { transform: translateX(24px); opacity: 0; } to { transform: none; opacity: 1; } }
.as-forbidden { margin-top: 12px; padding-top: 10px; border-top: 2px dashed rgba(27,21,36,0.25); }
.as-forbidden small { font-weight: 900; color: #b3203a; }
.as-forbidden li { margin-top: 4px; font-size: 1.25rem; font-weight: 800; color: #b3203a; }
.as-flash { padding: 8px 12px !important; border-radius: 12px; background: #7c1f33; font-weight: 800; text-align: center; animation: as-flash 3.5s both; }
@keyframes as-flash { 0%, 80% { opacity: 1; } 100% { opacity: 0; } }
.as-space { flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; }
.as-actions { flex: none; display: flex; }
.as-btn { min-height: 72px; margin: 0; padding: 8px 12px; border: 0; border-radius: 18px; color: #06281a; box-shadow: inset 0 -5px 0 rgba(0,0,0,0.2); display: flex; flex-direction: column; align-items: center; justify-content: center; }
.as-btn b { font-size: 1.35rem; font-weight: 900; line-height: 1.15; }
.as-btn small { font-weight: 700; }
.as-btn:disabled { opacity: 0.4; }
.as-btn--ok { flex: 2; margin-left: 10px; background: #57e39a; }
.as-btn--skip { flex: 1; background: var(--raised, #2b3152); color: inherit; }
.as-btn--report { flex: none; width: 100%; min-height: 92px; background: #e2475b; color: #fff; }
.is-drawing .as-btn { min-height: 54px; }
.as-link { padding: 10px 14px; border: 2px solid rgba(255,255,255,0.35); border-radius: 14px; background: none; color: inherit; font-weight: 700; }
.as-perform > .as-ask { position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 5; margin: 0 !important; padding: 12px; background: #141a30; box-shadow: 0 0 0 8px #141a30; display: flex; flex-direction: column; }
.as-ask__list { flex: 1; min-height: 0; overflow: auto; display: flex; flex-wrap: wrap; align-content: center; margin: 8px -5px; }
.as-ask .as-btn { flex: none; min-height: 54px; }
.as-person { width: calc(50% - 10px); margin: 5px; min-height: 68px; padding: 6px 10px; border: 0; border-radius: 16px; background: var(--c); color: #0d1122; display: flex; align-items: center; }
.as-person span { font-size: 1.8rem; }
.as-person b { min-width: 0; margin-left: 8px; font-weight: 900; font-size: 0.95rem; line-height: 1.15; text-align: left; word-wrap: break-word; }

/* Zusammenfassung */
.as-sum { flex: 1 1 0; min-height: 0; display: flex; flex-direction: column; padding-top: 12px; }
.as-gainline { text-align: center; font-weight: 700; }
.as-gainline b { margin-left: 8px; }
.as-sum ul { flex: 1 1 0; min-height: 0; overflow: auto; margin: 10px 0; }
.as-sum li { display: flex; align-items: center; margin-top: 6px; padding: 8px 12px; border-radius: 12px; background: var(--raised, #25223a); }
.as-sum li b { flex: 1; min-width: 0; margin-left: 10px; }
.as-sum li small { margin-left: 8px; color: var(--as-dim); font-weight: 700; }
.as-sum li.is-skipped, .as-sum li.is-open { opacity: 0.65; }
.as-sum li.is-violation b { text-decoration: line-through; }
@media (max-height: 600px) {
  .as-face { width: 64px; height: 64px; font-size: 2.3rem; }
  .as-card { padding: 12px; }
  .as-forbidden { margin-top: 6px; padding-top: 4px; }
  .as-forbidden li { margin-top: 0; font-size: 1.1rem; }
  .as-btn--report { min-height: 70px; }
  .as-onstage { margin: 8px 0 4px; }
  .as-onstage strong { font-size: 1.35rem; }
  .as-how { font-size: 0.95rem; line-height: 1.3; }
  .as-ctl--choose > .as-lead { margin-top: 8px; font-size: 1.1rem; }
  .as-level { min-height: 54px; }
  .as-link { padding: 7px 12px; font-size: 0.9rem; }
  /* Beim Zeichnen zählt jeder Pixel: Kopfzeile weg, Werkzeuge flacher. */
  .as-ctl.is-drawing .as-top { display: none; }
  .is-drawing .as-tool, .is-drawing .as-size { height: 36px; }
  .is-drawing .as-tools__row + .as-tools__row { margin-top: 5px; }
  .is-drawing .as-btn { min-height: 46px; padding: 3px 12px; }
  .is-drawing .as-btn b { font-size: 1.2rem; }
  .is-drawing .as-card { padding: 2px 10px; }
  .is-drawing .as-time { margin-top: 0; }
}
@media (prefers-reduced-motion: reduce) { .as-card { animation: none; } }

/* Zeichenfläche und Werkzeuge */
.as-pad-wrap { position: relative; flex: 1 1 0; min-height: 120px; display: flex; align-items: center; justify-content: center; }
.as-pad {
  display: block; background: #fff; border-radius: 14px; touch-action: none; -ms-touch-action: none;
  -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent; box-shadow: 0 6px 20px rgba(0,0,0,0.35);
}
.as-pad.is-locked { opacity: 0.6; }
.as-pad-lock {
  position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); padding: 10px 18px; border-radius: 14px;
  background: rgba(15,14,23,0.85); font-size: 1.3rem; font-weight: 900; pointer-events: none;
}
.as-full { text-align: center; font-weight: 800; color: #ff8c8c; font-size: 0.95rem; }
.as-tools { flex: none; padding-bottom: 2px; }
.as-tools[aria-disabled="true"] { opacity: 0.5; pointer-events: none; }
.as-tools__row { display: flex; align-items: center; justify-content: space-between; }
.as-tools__row + .as-tools__row { margin-top: 8px; }
.as-swatch {
  width: 30px; height: 30px; flex: none; padding: 0; margin: 0; border: 0; border-radius: 50%; background: var(--sw);
  box-shadow: inset 0 0 0 2px rgba(255,255,255,0.25); cursor: pointer; font-size: 1rem; line-height: 1;
}
.as-swatch.is-on { box-shadow: 0 0 0 2px var(--bg, #0f0e17), 0 0 0 4px #fff; }
.as-swatch--more { background: var(--sw); display: flex; align-items: center; justify-content: center; color: #fff; font-size: 0.8rem; text-shadow: 0 0 3px #000; }
.as-swatch--more.is-open { box-shadow: 0 0 0 2px var(--bg, #0f0e17), 0 0 0 4px var(--as-accent); }
.as-palette {
  position: absolute; left: 50%; bottom: 8px; transform: translateX(-50%); z-index: 2; padding: 12px; border-radius: 18px;
  width: 100%; max-width: 344px; display: grid; grid-template-columns: repeat(8, 1fr); gap: 10px; background: rgba(15,14,23,0.94);
  box-shadow: 0 10px 30px rgba(0,0,0,0.5);
}
.as-palette .as-swatch { width: 100%; height: 0; padding-top: 100%; }
.as-size, .as-tool {
  height: 42px; margin: 0; border: 0; border-radius: 12px; background: var(--raised, #25223a); color: inherit; font: inherit;
  font-weight: 800; font-size: 0.85rem; display: flex; align-items: center; justify-content: center; cursor: pointer;
}
.as-size { width: 34px; flex: none; }
.as-size span { display: block; flex: none; border-radius: 50%; box-shadow: 0 0 0 1px rgba(255,255,255,0.4); }
.as-size.is-on { box-shadow: inset 0 0 0 3px var(--as-accent); }
.as-tool { flex: 1; min-width: 0; margin-left: 6px; padding: 0 2px; flex-direction: column; white-space: nowrap; overflow: hidden; line-height: 1.1; }
.as-tool span { font-size: 1.15rem; }
.as-tool small { font-size: 0.66rem; font-weight: 800; letter-spacing: -0.02em; }
.as-tool--danger { color: #ff8c8c; }
.as-tool--pick:first-child { margin-left: 0; }
.as-tool--pick.is-on { box-shadow: inset 0 0 0 3px var(--as-accent); color: var(--as-accent); }
.as-size + .as-tool { margin-left: 8px; }
.as-tool:disabled { opacity: 0.5; }
@media (max-width: 370px) {
  .as-top { font-size: 0.75rem; }
  .as-teamtag { padding: 2px 8px; }
  .as-tool small { display: none; }
  .as-tool span { font-size: 1.3rem; }
  .as-size { width: 30px; }
  .as-swatch { width: 26px; height: 26px; }
  .as-palette { gap: 7px; padding: 10px; }
}
`;
