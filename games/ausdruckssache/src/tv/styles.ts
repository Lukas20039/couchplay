// Stylesheet der TV-View (1920×1080, 1rem = 1/60 der Höhe laut tv-web): Theater mit Samtvorhang.
// Kompatibel mit alten Android-TV-WebViews (Chrome ≥ 64): kein Flexbox-gap, kein
// inset, kein aspect-ratio, kein clamp(). Animationen nur über transform/opacity.
export const TV_CSS = /* css */ `
.as-tv {
  --as-dim: #b4bfdc;
  --as-panel: #1a2036;
  --as-accent: #5aa9ff;
  --as-gold: #ffd37a;
  position: absolute; top: 0; left: 0; width: 100%; height: 100%; box-sizing: border-box;
  overflow: hidden; display: flex; flex-direction: column; padding: 2rem 2.4rem; color: #f5f7ff;
  background: radial-gradient(80rem 40rem at 50% 0%, rgba(90,169,255,0.18), rgba(90,169,255,0) 70%), #0d1122;
  font-variant-numeric: tabular-nums;
}
.as-tv *, .as-tv *::before, .as-tv *::after { box-sizing: border-box; }
.as-tv h1, .as-tv h2, .as-tv p, .as-tv ol, .as-tv ul { margin: 0; padding: 0; }
.as-tv ol, .as-tv ul { list-style: none; }

.as-center { flex: 1; min-height: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; width: 100%; }
.as-title { font-size: 5rem; font-weight: 900; text-align: center; line-height: 1.1; }
.as-sub { font-size: 2.2rem; font-weight: 700; color: var(--as-gold); }
.as-avatar {
  width: 3.4rem; height: 3.4rem; flex: none; border-radius: 50%; background: var(--c); display: flex; align-items: center; justify-content: center; font-size: 2.1rem;
}
.as-tv .is-left { opacity: 0.35; }

/* Vorhang: zwei Hälften, die per scaleX nach außen gerafft werden */
.as-curtain {
  position: absolute; top: 0; width: 50.5%; height: 100%; transition: transform 1.1s cubic-bezier(.4,0,.2,1);
  background: repeating-linear-gradient(90deg, rgba(0,0,0,0.42) 0, rgba(0,0,0,0) 14%, rgba(255,255,255,0.12) 18%, rgba(0,0,0,0.42) 25%), #a8223c;
}
.as-curtain--l { left: 0; transform-origin: left center; }
.as-curtain--r { right: 0; transform-origin: right center; }
.as-valance {
  position: absolute; top: 0; left: 0; width: 100%; height: 13%;
  background: repeating-linear-gradient(90deg, rgba(0,0,0,0.35) 0, rgba(255,255,255,0.1) 4%, rgba(0,0,0,0.35) 8%), #8b1a31;
  border-bottom: 0.25rem solid var(--as-gold);
}

/* Intro */
.as-teams { display: flex; margin-top: 2rem; }
.as-team { width: 44rem; margin: 0 1.4rem; padding: 1.6rem 2rem 2rem; border-radius: 1.6rem; background: var(--as-panel); border-top: 0.6rem solid var(--c); }
.as-team h2 { font-size: 3rem; font-weight: 900; color: var(--c); }
.as-team li { display: flex; align-items: center; margin-top: 0.9rem; font-size: 2.6rem; font-weight: 800; }
.as-team li span:last-child, .as-cast li span:last-child { margin-left: 1.2rem; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.as-team .as-avatar { width: 4rem; height: 4rem; font-size: 2.5rem; }
.as-cast { display: flex; flex-wrap: wrap; justify-content: center; max-width: 92rem; margin-top: 2rem !important; }
.as-cast li { display: flex; align-items: center; margin: 0.7rem; padding: 0.8rem 2rem 0.8rem 0.8rem; border-radius: 4rem; background: var(--as-panel); font-size: 2.4rem; font-weight: 800; max-width: 28rem; }
.as-cast .as-avatar { width: 4.4rem; height: 4.4rem; font-size: 2.8rem; }
.as-rules { margin-top: 2.2rem !important; font-size: 1.9rem; color: var(--as-dim); text-align: center; }
.as-rules li { margin-top: 0.5rem; }
.as-starts { margin-top: 1.6rem !important; font-size: 2.2rem; font-weight: 700; }
.as-starts b { font-size: 3rem; margin-left: 0.5rem; color: var(--as-gold); }

/* Ansage */
.as-announce { flex: 1; min-height: 0; position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.as-topline { flex: none; display: flex; align-items: center; justify-content: center; min-height: 2.8rem; font-size: 1.7rem; font-weight: 700; color: var(--as-dim); white-space: nowrap; }
.as-finale { margin-left: 1.4rem; padding: 0.3rem 1.2rem; border-radius: 2rem; background: var(--as-gold); color: #2a1c00; font-weight: 900; }
.as-change { margin-top: 1rem !important; padding: 0.8rem 2rem !important; border-radius: 1.2rem; background: #2c3760; font-size: 2rem; font-weight: 800; }
.as-bigstage, .as-mainstage, .as-stage__box { position: relative; overflow: hidden; background: radial-gradient(circle at 50% 70%, #33406b, #151a30 75%); }
.as-bigstage { flex: none; width: 62rem; height: 27rem; margin-top: 1.4rem; border-radius: 1.6rem 1.6rem 0 0; border-bottom: 1rem solid #6b4526; box-shadow: 0 0 0 0.4rem var(--c); }
.as-bigstage__inner { position: absolute; top: 0; left: 0; width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; padding-top: 3rem; }
.as-spot { position: absolute; top: 0; left: 50%; width: 32rem; height: 100%; margin-left: -16rem; background: linear-gradient(180deg, rgba(255,240,190,0.42), rgba(255,240,190,0.06)); -webkit-clip-path: polygon(42% 0, 58% 0, 100% 100%, 0 100%); clip-path: polygon(42% 0, 58% 0, 100% 100%, 0 100%); }
.as-avatar--xl { position: relative; width: 14rem; height: 14rem; font-size: 8.8rem; }
.as-avatar--xxl { position: relative; width: 20rem; height: 20rem; font-size: 12.6rem; }
.as-headline { margin-top: 1.4rem !important; font-size: 3.6rem; font-weight: 900; text-align: center; max-width: 96rem; line-height: 1.15; }
.as-kindline { display: flex; align-items: center; margin-top: 1.4rem !important; font-size: 2.4rem; font-weight: 800; }
.as-kind { flex: none; padding: 0.5rem 1.4rem; border-radius: 2.4rem; background: var(--as-accent); color: #06152b; font-weight: 900; white-space: nowrap; }
.as-kindline > :last-child { margin-left: 1.2rem; }
.as-hintline { margin-top: 1.1rem !important; font-size: 2rem; color: var(--as-dim); font-weight: 700; text-align: center; }
.as-count { position: absolute; right: 1rem; top: 1rem; width: 7rem; height: 7rem; border-radius: 50%; background: var(--as-panel); display: flex; align-items: center; justify-content: center; font-size: 3.4rem; font-weight: 900; color: var(--as-gold); }

/* Auftritt */
.as-play { flex: 1; display: flex; min-height: 0; }
.as-main { flex: none; width: 56rem; height: 56rem; }
.as-sheet { width: 56rem; height: 56rem; border-radius: 1.4rem; overflow: hidden; background: #fff; box-shadow: 0 0 0 0.4rem rgba(255,255,255,0.1); }
.as-canvas { display: block; width: 100%; height: 100%; }
.as-mainstage { width: 100%; height: 100%; border-radius: 1.6rem 1.6rem 0 0; border-bottom: 1.6rem solid #6b4526; box-shadow: 0 0 0 0.4rem var(--c); }
.as-mainstage strong { position: relative; margin-top: 1.6rem; font-size: 3.6rem; font-weight: 900; max-width: 40rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.as-mainstage__icon { position: relative; font-size: 6rem; line-height: 1; margin-bottom: 1.2rem; }
.as-side { flex: 1; min-width: 0; margin-left: 2.4rem; display: flex; flex-direction: column; }
.as-side .as-topline { justify-content: flex-start; font-size: 1.4rem; }
.as-side .as-finale { margin-left: 1rem; padding: 0.3rem 1rem; font-size: 1.2rem; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.as-who { flex: none; display: flex; align-items: center; margin-top: 0.4rem; }
.as-who__name { flex: 1; min-width: 0; margin: 0 1rem; font-size: 2.4rem; font-weight: 900; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.as-who .as-kind { font-size: 1.7rem; }
.as-secs { flex: none; width: 6.4rem; text-align: right; font-size: 4rem; line-height: 1; font-weight: 900; color: var(--as-gold); }
.as-secs.is-hurry { color: #ff6b70; }
.as-bar { flex: none; height: 1.1rem; margin-top: 0.8rem; border-radius: 0.6rem; background: rgba(255,255,255,0.1); overflow: hidden; }
.as-bar span { display: block; height: 100%; background: var(--as-gold); transform-origin: left center; transition: transform 0.25s linear; }
.as-bar span.is-hurry { background: #ff6b70; }
.as-meta { flex: none; margin-top: 0.7rem !important; font-size: 1.6rem; font-weight: 700; color: var(--as-dim); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.as-meta--strong { color: var(--as-gold); font-weight: 900; }
.as-violation { flex: none; margin-top: 0.7rem !important; padding: 0.6rem 1.2rem !important; border-radius: 1rem; background: #7c1f33; font-size: 1.7rem; font-weight: 800; animation: as-pop 0.4s both; }
.as-solved { flex: 1 1 0; min-height: 0; overflow: hidden; margin-top: 1.2rem; padding: 1.2rem 1.4rem; border-radius: 1.4rem; background: var(--as-panel); }
.as-solved h2 { font-size: 1.8rem; font-weight: 800; color: var(--as-dim); }
.as-solved h2 b { color: #57e39a; }
.as-solved p { margin-top: 1rem; font-size: 1.8rem; color: var(--as-dim); }
.as-solved ul { display: flex; flex-wrap: wrap; }
.as-solved li { max-width: 100%; margin: 0.7rem 0.7rem 0 0; padding: 0.4rem 1.1rem; border-radius: 1rem; background: rgba(87,227,154,0.18); font-size: 1.8rem; font-weight: 800; }
.as-solved li:first-child { animation: as-pop 0.4s both; background: #57e39a; color: #06281a; }
.as-solved li small { margin-left: 0.7rem; padding: 0.1rem 0.7rem; border-radius: 1rem; background: var(--c); color: #0d1122; font-size: 1.3rem; }

/* Bühnen mit Vorhang (Punktestand) */
.as-stages { flex: none; display: flex; margin: 1.2rem -0.5rem 0 !important; }
.as-stage { flex: 1 1 0; min-width: 0; margin: 0 0.5rem; }
.as-stage__box { height: 8.6rem; border-radius: 0.9rem 0.9rem 0 0; border-bottom: 0.5rem solid #6b4526; }
.as-stage__cast { position: absolute; top: 0; left: 0; width: 100%; height: 100%; display: flex; align-items: flex-end; justify-content: center; padding-bottom: 0.5rem; }
.as-stage__cast .as-avatar { margin: 0 0.15rem; }
.as-stage__foot { display: flex; align-items: center; padding: 0.4rem 0.8rem; border-radius: 0 0 0.9rem 0.9rem; background: var(--as-panel); border-bottom: 0.4rem solid var(--c); font-size: 1.7rem; font-weight: 800; }
.as-stage__name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.as-stage__gain { margin-left: 0.6rem; color: #57e39a; font-size: 1.4rem; }
.as-stage__foot b { margin-left: 0.8rem; font-size: 2.2rem; font-weight: 900; }
.as-stage.is-active .as-stage__foot { background: #2c3760; }
.as-stage.is-active .as-stage__box { box-shadow: 0 0 0 0.25rem var(--as-gold); }
.as-stages--solo .as-stage__foot { padding: 0.3rem 0.6rem; font-size: 1.35rem; }
.as-stages--solo .as-stage__foot b { font-size: 1.7rem; margin-left: 0.4rem; }
.as-side .as-stages--solo .as-stage__box { height: 6rem; }
.as-side .as-stages--solo .as-stage__gain { display: none; }
.as-side .as-stages.is-many { flex-wrap: wrap; margin-top: 0.6rem !important; }
.as-side .as-stages.is-many .as-stage { flex: 0 0 25%; margin: 0.6rem 0 0; padding: 0 0.4rem; }
.as-side .as-stages.is-many .as-stage__box { height: 4.8rem; }
.as-side .as-stages.is-many .as-avatar { width: 2.9rem; height: 2.9rem; font-size: 1.8rem; }
.as-stages.is-big { width: 78rem; margin-top: 2rem !important; }
.as-stages.is-big .as-stage__box { height: 13rem; }
.as-stages.is-big .as-avatar { width: 5rem; height: 5rem; font-size: 3.1rem; }
.as-stages.is-big.as-stages--solo { width: 100%; max-width: 100rem; }
.as-stages.is-big.as-stages--solo .as-stage__box { height: 10rem; }

/* Zusammenfassung */
.as-entries { display: flex; flex-wrap: wrap; justify-content: center; max-width: 100rem; margin-top: 1.6rem !important; max-height: 25rem; overflow: hidden; }
.as-entries li { display: flex; align-items: center; margin: 0.5rem; padding: 0.7rem 1.5rem; border-radius: 1.2rem; background: var(--as-panel); font-size: 2.1rem; }
.as-entries b { margin-left: 0.8rem; font-weight: 800; }
.as-entries small { margin-left: 0.8rem; font-size: 1.5rem; color: var(--as-dim); }
.as-entries em { margin-left: 0.9rem; font-style: normal; font-weight: 900; color: #57e39a; }
.as-entries .is-ok { background: rgba(87,227,154,0.17); }
.as-entries .is-violation b { text-decoration: line-through; }
.as-entries .is-skipped, .as-entries .is-open { color: var(--as-dim); }
.as-entries.is-dense li { font-size: 1.65rem; margin: 0.35rem; padding: 0.45rem 1.1rem; }

/* Finale */
.as-finals { display: flex; flex-wrap: wrap; justify-content: center; width: 100%; margin-top: 2.4rem !important; }
.as-final { width: 22rem; margin: 0.8rem 1rem; animation: as-rise 0.7s both; }
.as-final .as-stage__box { height: 14rem; }
.as-final .as-avatar { width: 7rem; height: 7rem; font-size: 4.4rem; }
.as-final__foot { display: flex; flex-direction: column; align-items: center; padding: 1rem; border-radius: 0 0 1rem 1rem; background: var(--as-panel); border-bottom: 0.5rem solid var(--c); font-size: 2rem; text-align: center; }
.as-final__foot small { font-size: 1.6rem; font-weight: 800; color: var(--as-dim); }
.as-final__foot strong { max-width: 100%; font-weight: 900; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.as-final__foot b { color: var(--as-gold); }
.as-final__names { font-size: 1.6rem; color: var(--as-dim); }
.as-final.is-winner .as-stage__box { box-shadow: 0 0 0 0.35rem var(--as-gold), 0 0 4rem rgba(255,211,122,0.45); }
.as-finals--teams .as-final { width: 44rem; }
.as-finals--teams .as-stage__box { height: 21rem; }
.as-finals--teams .as-final__foot { font-size: 2.8rem; }
.as-finals.is-many .as-final { width: 23rem; margin: 0.6rem 0.8rem; }
.as-finals.is-many .as-stage__box { height: 9.6rem; }
.as-finals.is-many .as-avatar { width: 5.4rem; height: 5.4rem; font-size: 3.4rem; }
.as-finals.is-many .as-final__foot { padding: 0.5rem; font-size: 1.8rem; line-height: 1.25; }

@keyframes as-pop { from { transform: scale(0.6); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes as-rise { from { transform: translateY(4rem); opacity: 0; } to { transform: none; opacity: 1; } }
@media (prefers-reduced-motion: reduce) {
  .as-curtain { transition: none; }
  .as-violation, .as-solved li:first-child, .as-final { animation: none; }
}
`;
