// Stylesheet der Controller-View (Handy, Hochformat, px-basiert wie controller-pwa).
// Warnschild-Look: gelbgrüne Tafel mit schwarzem Rand für die Anweisung, sonst ruhige dunkle Flächen.
export const CONTROLLER_CSS = /* css */ `
.rf-ctl {
  --rf-accent: #b6e33d;
  --rf-ink: #16180f;
  --rf-raised: #2b2f22;
  --rf-dim: #b9bda9;
  --rf-trap: #ff7a45;
  flex: 1; display: flex; flex-direction: column; min-height: 0;
  color: var(--text, #f7f9ee); font-variant-numeric: tabular-nums;
}
.rf-ctl > :not(:first-child) { margin-top: 10px; }
.rf-ctl *, .rf-ctl *::before, .rf-ctl *::after { box-sizing: border-box; }
.rf-ctl h2, .rf-ctl p { margin: 0; }
.rf-ctl button { font: inherit; color: inherit; cursor: pointer; touch-action: manipulation; -webkit-user-select: none; user-select: none; }
.rf-ctl button:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
.rf-top { display: flex; justify-content: space-between; font-weight: 800; color: var(--rf-dim); flex: none; }
.rf-msg { flex: 1; display: flex; align-items: center; justify-content: center; text-align: center; font-size: 1.2rem; font-weight: 700; padding: 0 12px; }
.rf-big { font-size: 1.7rem; font-weight: 900; }
.rf-time { height: 8px; border-radius: 4px; background: rgba(255,255,255,0.12); overflow: hidden; flex: none; }
.rf-time span { display: block; height: 100%; background: var(--rf-accent); transform-origin: left center; }
@keyframes rf-drain { to { transform: scaleX(0); } }

.rf-sign {
  flex: none; padding: 12px 14px; border-radius: 14px; background: var(--rf-accent); color: var(--rf-ink);
  box-shadow: inset 0 0 0 3px var(--rf-accent), inset 0 0 0 6px var(--rf-ink);
  font-size: 1.2rem; font-weight: 800; line-height: 1.25; text-align: center; overflow-wrap: break-word;
}
.rf-sign.is-long { font-size: 1.05rem; }
.rf-hint { flex: none; text-align: center; font-weight: 700; color: var(--rf-accent); }

.rf-pad { flex: 1; min-height: 0; display: grid; grid-gap: 10px; gap: 10px; grid-auto-rows: minmax(46px, 130px); align-content: center; }
.rf-pad--1 { grid-template-columns: 1fr; grid-auto-rows: minmax(46px, 84px); }
.rf-pad--2 { grid-template-columns: 1fr 1fr; }
.rf-pad--3 { grid-template-columns: 1fr 1fr 1fr; }
.rf-tile {
  margin: 0; padding: 6px 10px; border: 0; border-radius: 16px; min-width: 0; background: var(--rf-raised);
  box-shadow: inset 0 0 0 2px rgba(255,255,255,0.14), inset 0 -5px 0 rgba(0,0,0,0.3);
  display: flex; align-items: center; justify-content: center; text-align: center; font-size: 1.25rem !important; font-weight: 800 !important; line-height: 1.2 !important;
}
.rf-tile:active { transform: scale(0.97); }
.rf-pad--1 .rf-tile { font-size: 1.1rem !important; }
.rf-tile.is-icon { font-size: 2.3rem !important; }
.rf-tile.is-s { font-size: 1.05rem !important; }
.rf-tile.is-m { font-size: 1.6rem !important; }
.rf-tile.is-l { font-size: 2.6rem !important; }
.rf-tile.is-color { background: var(--c); color: var(--rf-ink) !important; }
.rf-tile__shape { margin-right: 8px; font-size: 1.5rem; }
.rf-tile.is-used { opacity: 0.35; }

.rf-onebutton { flex: 1; min-height: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.rf-push {
  width: 210px; height: 210px; flex: none; border: 0; border-radius: 50%; padding: 18px; background: var(--rf-trap); color: var(--rf-ink) !important;
  font-size: 1.6rem !important; font-weight: 900 !important; line-height: 1.15 !important;
  box-shadow: inset 0 0 0 8px rgba(0,0,0,0.2), 0 10px 0 #a5441d;
}
.rf-push:active { transform: translateY(6px); box-shadow: inset 0 0 0 8px rgba(0,0,0,0.2), 0 4px 0 #a5441d; }
.rf-actions { display: grid; grid-template-columns: 1fr 1fr; grid-gap: 10px; gap: 10px; width: 100%; margin-top: 26px; }
.rf-action { min-height: 56px; border: 0; border-radius: 16px; padding: 6px 10px; background: var(--rf-raised); font-size: 1.05rem !important; font-weight: 800 !important; line-height: 1.2 !important; }
.rf-action.is-main { background: var(--rf-accent); color: var(--rf-ink) !important; }

.rf-locked {
  flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center;
  border-radius: 18px; background: rgba(182,227,61,0.1); box-shadow: inset 0 0 0 2px var(--rf-accent); padding: 16px;
}
.rf-locked strong { font-size: 1.6rem; font-weight: 900; }
.rf-locked__pick { margin-top: 8px; font-size: 1.4rem; font-weight: 800; color: var(--rf-accent); }
.rf-locked small { margin-top: 10px; font-size: 1rem; color: var(--rf-dim); }

.rf-result { flex: 1; min-height: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
.rf-result > :not(:first-child) { margin-top: 10px; }
.rf-result > strong { font-size: 1.8rem; font-weight: 900; }
.rf-badge { position: relative; width: 150px; height: 150px; flex: none; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: var(--rf-raised); }
.rf-badge b { font-size: 2.1rem; font-weight: 900; }
.is-ok .rf-badge { background: var(--rf-accent); color: var(--rf-ink); }
.is-ok > strong { color: var(--rf-accent); }
.is-trap > strong { color: var(--rf-trap); }
.rf-did { font-weight: 700; color: var(--rf-dim); }
.rf-answer { font-size: 1.25rem; font-weight: 900; padding: 8px 14px; border-radius: 12px; background: var(--rf-raised); max-width: 100%; }
.rf-answer small { font-size: 0.95rem; color: var(--rf-accent); }
.rf-why { font-size: 1.05rem; line-height: 1.35; padding: 0 6px; }
.rf-gain { font-size: 2.2rem; font-weight: 900; color: var(--rf-accent); }
.rf-award { padding: 8px 16px; border-radius: 12px; background: var(--rf-accent); color: var(--rf-ink); font-weight: 900; }
@media (max-height: 620px) {
  .rf-badge { width: 104px; height: 104px; }
  .rf-badge b { font-size: 1.5rem; }
  .rf-push { width: 160px; height: 160px; font-size: 1.3rem !important; }
  .rf-sign { font-size: 1.08rem; padding: 11px 12px; }
  .rf-sign.is-long { font-size: 0.98rem; }
  .rf-ctl > :not(:first-child) { margin-top: 8px; }
  .rf-pad { grid-gap: 7px; gap: 7px; }
  .rf-tile { padding: 4px 8px; }
}
`;
