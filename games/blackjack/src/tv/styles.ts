// Stylesheet der TV-View (1920×1080, 1rem = 1/60 der Höhe laut tv-web).
// Kompatibel mit alten Android-TV-WebViews (Chrome ≥ 64): kein Flexbox-gap, kein
// inset, kein aspect-ratio, kein clamp(). Animationen nur über transform/opacity.
export const TV_CSS = /* css */ `
.bj-tv {
  --bj-gold: #f2c65a;
  --bj-good: #5df0a0;
  --bj-bad: #ff7b87;
  --bj-dim: #b9d8c8;
  position: absolute; top: 0; left: 0; width: 100%; height: 100%; box-sizing: border-box; overflow: hidden;
  color: #fff; background: radial-gradient(80rem 50rem at 50% 20%, #3a2230, #120c18 80%);
  font-variant-numeric: tabular-nums;
}
.bj-tv *, .bj-tv *::before, .bj-tv *::after { box-sizing: border-box; }
.bj-tv h1, .bj-tv p, .bj-tv ol { margin: 0; padding: 0; }
.bj-tv ol { list-style: none; }

/* Tisch: Holzrand und Filz */
.bj-rim, .bj-felt { position: absolute; left: -14%; right: -14%; top: -4rem; }
.bj-rim { bottom: 1.6rem; border-radius: 0 0 50% 50% / 0 0 24rem 24rem; background: linear-gradient(#4a2415, #7c4324 70%, #b06a3a 97%, #5a2d18); box-shadow: 0 1.4rem 3rem rgba(0,0,0,0.6); }
.bj-felt {
  bottom: 3.6rem; border-radius: 0 0 50% 50% / 0 0 23rem 23rem;
  background: radial-gradient(60rem 36rem at 50% 30%, #1f9a63, #0f6a42 60%, #084a2e);
  box-shadow: inset 0 -1rem 2.4rem rgba(0,0,0,0.45), 0 0 0 0.25rem rgba(242,198,90,0.55);
}
.bj-tv--intro .bj-felt, .bj-tv--final .bj-felt { background: radial-gradient(70rem 40rem at 50% 30%, #157a4d, #0a4e31 65%, #063822); }
.bj-print { position: absolute; left: 50%; top: 20.2rem; width: 62rem; height: 9.3rem; margin-left: -31rem; overflow: visible; }
.bj-shoe { position: absolute; right: 3rem; top: 7.4rem; width: 13rem; height: 9rem; }
.bj-round { position: absolute; left: 3rem; top: 1.8rem; padding: 0.5rem 1.6rem; border-radius: 99rem; background: rgba(0,0,0,0.35); font-size: 1.9rem; font-weight: 800; }
.bj-clock { position: absolute; right: 3rem; top: 1.2rem; width: 6rem; height: 6rem; }
.bj-clock svg { width: 100%; height: 100%; }
.bj-clock circle { fill: rgba(0,0,0,0.4); stroke: rgba(255,255,255,0.15); stroke-width: 8; }
.bj-clock .bj-clock__run { fill: none; stroke: var(--bj-gold); stroke-linecap: round; }
.bj-clock.is-hurry .bj-clock__run { stroke: var(--bj-bad); }
.bj-clock b { position: absolute; top: 0; left: 0; width: 100%; line-height: 6rem; text-align: center; font-size: 2.6rem; font-weight: 900; }
.bj-clock.is-hurry b { color: var(--bj-bad); }

/* Karten */
.bj-fan { display: flex; }
.bj-card { display: block; flex: none; position: relative; animation: bj-deal 0.45s cubic-bezier(.2,.8,.3,1) both; }
.bj-card__svg { display: block; width: 100%; height: 100%; border-radius: 9% / 6.4%; box-shadow: 0 0.3rem 0.7rem rgba(0,0,0,0.4); font-family: Georgia, "Noto Serif", serif; }
.bj-card.is-flip { animation: bj-flip 0.45s ease-out both; }
.bj-slot { display: block; width: 8.4rem; height: 11.76rem; margin-right: 1rem; border-radius: 0.8rem; border: 0.18rem dashed rgba(255,255,255,0.28); }
.bj-slot--seat { margin-right: 0; }

/* Dealer */
.bj-dealer { position: absolute; top: 1.4rem; left: 50%; width: 52rem; margin-left: -26rem; height: 15rem; display: flex; align-items: flex-end; justify-content: center; }
.bj-croupier { width: 15rem; height: 15rem; flex: none; margin-right: 2rem; }
.bj-croupier.is-happy { animation: bj-nod 0.7s ease-in-out 3; }
.bj-croupier.is-sad { animation: bj-shake 0.5s 2; }
.bj-dealer__cards { position: relative; display: flex; align-items: center; min-width: 20rem; height: 13rem; }
.bj-total {
  min-width: 3.6rem; padding: 0.15rem 1rem; border-radius: 99rem; text-align: center; white-space: nowrap;
  font-size: 1.9rem; font-weight: 900; color: #10241a; background: #fff; box-shadow: 0 0.2rem 0.6rem rgba(0,0,0,0.4);
}
.bj-total--dealer { margin-left: 1.4rem; font-size: 3rem; padding: 0.3rem 1.5rem; }
.bj-total.is-bust { color: #fff; background: #c22a40; }
.bj-total.is-best { background: var(--bj-gold); }
.bj-status { position: absolute; top: 17.1rem; left: 0; width: 100%; text-align: center; font-size: 2.5rem; font-weight: 900; line-height: 1.2; text-shadow: 0 0.2rem 0.6rem rgba(0,0,0,0.5); animation: bj-pop 0.35s both; }
.bj-status small { margin-left: 1.2rem; font-size: 1.9rem; font-weight: 700; color: #d9f2e2; }
.bj-status--result, .bj-status--bet { color: var(--bj-gold); }

/* Plätze */
.bj-seats { position: absolute; left: 0; bottom: 1.2rem; width: 100%; display: flex; justify-content: center; align-items: flex-end; }
.bj-seat { flex: none; display: flex; flex-direction: column; align-items: center; }
.bj-hands { display: flex; flex-direction: column; align-items: center; }
.bj-hands.is-side { flex-direction: row; align-items: flex-end; }
.bj-hand { position: relative; display: flex; flex-direction: column; align-items: center; }
.bj-hands.is-side .bj-hand { margin: 0 0.4rem; }
.bj-hands:not(.is-side) .bj-hand + .bj-hand { margin-top: 0.7rem; }
.bj-hand > .bj-total { position: absolute; top: -1.3rem; right: -1rem; z-index: 2; }
.bj-hand.is-natural > .bj-total { right: auto; background: var(--bj-gold); animation: bj-pop 0.4s both; }
.bj-hand.is-active .bj-card__svg { box-shadow: 0 0 0 0.3rem var(--bj-gold), 0 0.3rem 0.7rem rgba(0,0,0,0.4); }
.bj-hand.is-bust .bj-fan, .bj-hand.is-lose .bj-fan { opacity: 0.55; }
.bj-hand.is-win .bj-card__svg, .bj-hand.is-blackjack .bj-card__svg, .bj-hand.is-natural .bj-card__svg { box-shadow: 0 0 1.6rem rgba(242,198,90,0.85); }
.bj-ribbon { position: absolute; top: 50%; left: 50%; z-index: 2; margin-top: -1.4rem; transform: translateX(-50%); padding: 0.25rem 0.9rem; border-radius: 0.6rem; white-space: nowrap; font-size: 1.6rem; font-weight: 900; line-height: 2.2rem; color: #10241a; background: #e9ece9; box-shadow: 0 0.3rem 0.9rem rgba(0,0,0,0.5); animation: bj-ribbon 0.4s 0.15s both; }
.bj-ribbon.is-win { background: var(--bj-good); }
.bj-ribbon.is-blackjack { background: var(--bj-gold); }
.bj-ribbon.is-lose, .bj-ribbon.is-bust { color: #fff; background: #c22a40; }
.bj-bet { display: flex; align-items: center; justify-content: center; height: 3.6rem; margin: 0.5rem 0 0.4rem; font-size: 1.9rem; font-weight: 900; color: var(--bj-gold); }
.bj-bet > span:only-child { font-size: 1.6rem; font-weight: 700; color: var(--bj-dim); }
.bj-bet__stack { display: flex; align-items: flex-end; justify-content: center; width: 4.4rem; height: 3.6rem; margin-right: 0.5rem; }
.bj-stack { display: block; max-height: 100%; animation: bj-pop 0.35s both; }
.bj-plaque {
  position: relative; display: flex; align-items: center; max-width: 95%; padding: 0.5rem 1.2rem 0.5rem 0.5rem; border-radius: 99rem;
  background: #1b1420; box-shadow: 0 0 0 0.2rem var(--c), 0 0.5rem 1.2rem rgba(0,0,0,0.5);
}
.bj-av { width: 4.2rem; height: 4.2rem; flex: none; border-radius: 50%; background: var(--c); display: flex; align-items: center; justify-content: center; font-size: 2.5rem; line-height: 1; }
.bj-plaque__text { display: flex; flex-direction: column; min-width: 0; margin-left: 0.7rem; line-height: 1.15; font-size: 1.7rem; font-weight: 800; }
.bj-plaque__text b { max-width: 14rem; font-size: 1.6rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bj-plaque__text span { color: var(--bj-gold); }
.bj-seats.is-dense .bj-plaque { padding-right: 1rem; }
.bj-seats.is-dense .bj-av { width: 3.3rem; height: 3.3rem; font-size: 2rem; }
.bj-seats.is-dense .bj-plaque__text { margin-left: 0.5rem; font-size: 1.5rem; }
.bj-seats.is-dense .bj-plaque__text b { font-size: 1.45rem; }
.bj-seat.is-thinking .bj-plaque { box-shadow: 0 0 0 0.35rem var(--bj-gold), 0 0 1.8rem rgba(242,198,90,0.6); }
.bj-seat.is-ready .bj-plaque::after { content: "✓"; position: absolute; top: -1.1rem; right: -0.9rem; width: 2.2rem; height: 2.2rem; border-radius: 50%; background: var(--bj-good); color: #0b2417; font-size: 1.5rem; font-weight: 900; line-height: 2.2rem; text-align: center; }
.bj-seat.is-out .bj-plaque { opacity: 0.7; }
.bj-seat.is-off { opacity: 0.45; }
.bj-delta { padding: 0 1.4rem; border-radius: 99rem; white-space: nowrap; font-size: 2.4rem; font-weight: 900; line-height: 3.4rem; background: #1b1420; animation: bj-pop 0.45s 0.5s both; }
.bj-delta.is-plus { color: var(--bj-good); }
.bj-delta.is-minus { color: var(--bj-bad); }

/* Intro und Endstand */
.bj-center { position: absolute; top: 0; left: 0; width: 100%; height: 100%; padding: 2.4rem 4rem 2rem; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.bj-hero { display: flex; align-items: center; }
.bj-hero__cards { display: flex; margin-right: 3.4rem; transform: rotate(-8deg); }
.bj-hero .bj-croupier { width: 17rem; height: 17rem; margin: 0 0 0 3rem; }
.bj-title { font-size: 9rem; font-weight: 900; line-height: 1; color: var(--bj-gold); text-shadow: 0 0.5rem 0 rgba(0,0,0,0.35); }
.bj-title--mid { font-size: 5rem; }
.bj-lead { margin-top: 1rem !important; font-size: 2.7rem; font-weight: 800; }
.bj-rules { margin-top: 2.4rem !important; max-width: 98rem; font-size: 2.2rem; font-weight: 600; line-height: 1.35; }
.bj-rules li { position: relative; margin-top: 0.9rem; padding-left: 2.8rem; }
.bj-rules li::before { content: ""; position: absolute; left: 0.2rem; top: 0.8rem; width: 1.3rem; height: 1.3rem; background: var(--bj-gold); transform: rotate(45deg); }
.bj-starts { margin-top: 1.8rem !important; font-size: 2.2rem; color: #d9f2e2; }
.bj-starts b { margin-left: 0.6rem; font-size: 3rem; color: var(--bj-gold); }
.bj-guests { display: flex; justify-content: center; margin-top: 1.6rem; }
.bj-guest { display: flex; flex-direction: column; align-items: center; width: 11.4rem; }
.bj-guest small { max-width: 10.8rem; margin-top: 0.4rem; font-size: 1.6rem; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bj-list { width: 82rem; margin-top: 1.4rem !important; }
.bj-rank { display: flex; align-items: center; height: 5.6rem; padding: 0 1.8rem; border-radius: 1.4rem; background: rgba(0,0,0,0.38); font-size: 2.4rem; font-weight: 800; animation: bj-slide 0.4s both; }
.bj-rank + .bj-rank { margin-top: 0.6rem; }
.bj-list.is-dense .bj-rank { height: 4.1rem; font-size: 2rem; }
.bj-list.is-dense .bj-rank + .bj-rank { margin-top: 0.4rem; }
.bj-list.is-dense .bj-av { width: 3.3rem; height: 3.3rem; font-size: 2rem; }
.bj-rank.is-first { box-shadow: inset 0 0 0 0.3rem var(--bj-gold); }
.bj-rank.is-left { opacity: 0.5; }
.bj-rank__no { width: 4rem; color: var(--bj-dim); }
.bj-rank__name { flex: 1; min-width: 0; margin-left: 1.4rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bj-rank__stack { display: flex; align-items: flex-end; justify-content: center; width: 4.6rem; height: 3.3rem; }
.bj-rank__score { width: 19rem; text-align: right; white-space: nowrap; color: var(--bj-gold); }
.bj-awards { display: flex; justify-content: center; margin-top: 1.6rem; }
.bj-award { display: flex; align-items: center; width: 31rem; margin: 0 0.7rem; padding: 0.8rem 1.4rem; border-radius: 1.4rem; background: rgba(0,0,0,0.38); }
.bj-award__icon { margin-right: 1.1rem; font-size: 3.2rem; }
.bj-award__text { display: flex; flex-direction: column; min-width: 0; line-height: 1.25; }
.bj-award__text b { font-size: 1.6rem; color: var(--bj-gold); }
.bj-award__text span { font-size: 2rem; font-weight: 900; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bj-award__text small { font-size: 1.5rem; color: var(--bj-dim); }
.bj-timebar { width: 82rem; height: 0.8rem; margin-top: 1.6rem; border-radius: 1rem; background: rgba(0,0,0,0.35); overflow: hidden; }
.bj-timebar span { display: block; height: 100%; background: var(--bj-gold); transform-origin: left center; transition: transform 0.25s linear; }

@keyframes bj-deal { from { transform: translate(34rem, -26rem) rotate(70deg); opacity: 0; } 25% { opacity: 1; } to { transform: none; opacity: 1; } }
@keyframes bj-flip { from { transform: scaleX(0); } to { transform: none; } }
@keyframes bj-pop { from { transform: scale(0.7); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes bj-ribbon { from { transform: translateX(-50%) scale(0.5); opacity: 0; } to { transform: translateX(-50%); opacity: 1; } }
@keyframes bj-slide { from { transform: translateX(-3rem); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes bj-nod { 0%, 100% { transform: none; } 50% { transform: translateY(0.5rem); } }
@keyframes bj-shake { 0%, 100% { transform: none; } 25% { transform: translateX(-0.5rem); } 75% { transform: translateX(0.5rem); } }
@media (prefers-reduced-motion: reduce) {
  .bj-tv * { animation-duration: 0.01ms !important; animation-delay: 0ms !important; animation-iteration-count: 1 !important; }
}
`;
