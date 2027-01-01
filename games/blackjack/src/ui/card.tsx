// Spielkarten als Vektorgrafik. Farbsymbole sind eigene Pfade, weil Android ♥ und Co. gern als Emoji zeichnet.
import { rankOf, suitOf, type Card, type Rank, type Suit } from "../cards.js";
import { t } from "../i18n/de.js";

/** Um (0,0) gezeichnet, etwa 20 Einheiten groß. */
const SUIT_PATHS: Record<Suit, string> = {
  H: "M0 10 C-3 6 -10 2 -10 -3.5 C-10 -7.5 -7.4 -9.5 -5 -9.5 C-2.6 -9.5 -.8 -8 0 -6 C.8 -8 2.6 -9.5 5 -9.5 C7.4 -9.5 10 -7.5 10 -3.5 C10 2 3 6 0 10Z",
  D: "M0 -11 Q3.5 -4.5 8 0 Q3.5 4.5 0 11 Q-3.5 4.5 -8 0 Q-3.5 -4.5 0 -11Z",
  S: "M0 -10.5 C3 -6 10 -2.5 10 3 C10 6.3 7.6 8 5.2 8 C3.4 8 1.9 7.1 1.1 5.7 C1.3 8 2 9.6 3.6 11 L-3.6 11 C-2 9.6 -1.3 8 -1.1 5.7 C-1.9 7.1 -3.4 8 -5.2 8 C-7.6 8 -10 6.3 -10 3 C-10 -2.5 -3 -6 0 -10.5Z",
  C: "M0 -10.5 a4.8 4.8 0 0 1 3.9 7.6 a4.8 4.8 0 1 1 -2.9 8.3 C1.2 8 2 9.6 3.6 11 L-3.6 11 C-2 9.6 -1.2 8 -1 5.4 a4.8 4.8 0 1 1 -2.9 -8.3 a4.8 4.8 0 0 1 3.9 -7.6Z",
};
const SUIT_NAMES: Record<Suit, string> = { S: "Pik", H: "Herz", D: "Karo", C: "Kreuz" };
const RANK_NAMES: Partial<Record<Rank, string>> = { A: "Ass", J: "Bube", Q: "Dame", K: "König" };

const isRed = (s: Suit): boolean => s === "H" || s === "D";
const ink = (s: Suit): string => (isRed(s) ? "#cf1f38" : "#1a1f33");

const L = 36;
const M = 50;
const R = 64;
const CORNERS: Array<[number, number]> = [[L, 29], [R, 29], [L, 111], [R, 111]];
const ROWS4: Array<[number, number]> = [29, 56.3, 83.7, 111].flatMap((y): Array<[number, number]> => [[L, y], [R, y]]);
const PIPS: Partial<Record<Rank, Array<[number, number]>>> = {
  "2": [[M, 29], [M, 111]],
  "3": [[M, 29], [M, 70], [M, 111]],
  "4": CORNERS,
  "5": [...CORNERS, [M, 70]],
  "6": [...CORNERS, [L, 70], [R, 70]],
  "7": [...CORNERS, [L, 70], [R, 70], [M, 49.5]],
  "8": [...CORNERS, [L, 70], [R, 70], [M, 49.5], [M, 90.5]],
  "9": [...ROWS4, [M, 70]],
  "10": [...ROWS4, [M, 42.5], [M, 97.5]],
};

const SuitMark = ({ s, x, y, k, flip = false, fill }: { s: Suit; x: number; y: number; k: number; flip?: boolean; fill?: string }) => (
  <path d={SUIT_PATHS[s]} fill={fill ?? ink(s)} transform={`translate(${x} ${y}) scale(${flip ? -k : k})`} />
);

const Corner = ({ r, s }: { r: Rank; s: Suit }) => (
  <g>
    <text x="14.5" y="27" text-anchor="middle" font-size="27" font-weight="800" fill={ink(s)} {...(r === "10" ? { textLength: 22, lengthAdjust: "spacingAndGlyphs" } : {})}>
      {r}
    </text>
    <SuitMark s={s} x={14.5} y={41} k={0.82} />
  </g>
);

/** Obere Hälfte einer Bildkarte; die untere ist dieselbe Figur, gedreht. */
function Court({ r, s }: { r: Rank; s: Suit }) {
  const robe = isRed(s) ? "#c41f3a" : "#21479b";
  const dark = isRed(s) ? "#7d1024" : "#122a61";
  const gold = "#f0b93a";
  const hair = r === "K" ? "#8a8f9c" : r === "Q" ? "#8a4b22" : "#d08a35";
  return (
    <g>
      {/* Gewand */}
      <path d="M27 70 L27 65 Q31 52 44 50 L56 50 Q69 52 73 65 L73 70Z" fill={robe} />
      <path d="M27 70 L27 65 Q30 56 37 52.5 L45 70Z M73 70 L73 65 Q70 56 63 52.5 L55 70Z" fill={dark} />
      <path d="M43 50 L50 60 L57 50 L60 51 L53 70 L47 70 L40 51Z" fill={gold} />
      <circle cx="50" cy="64" r="2.4" fill={robe} />
      {/* Haare hinten */}
      {r === "Q" && <path d="M38 36 Q37 54 43 54 L57 54 Q63 54 62 36 Q61 25 50 25 Q39 25 38 36Z" fill={hair} />}
      {r === "J" && <path d="M39 36 L39 46 Q41 49 44 47 L56 47 Q59 49 61 46 L61 36 Q60 26 50 26 Q40 26 39 36Z" fill={hair} />}
      {r === "K" && <path d="M40 35 L40 46 L60 46 L60 35Z" fill={hair} />}
      {/* Hals und Gesicht */}
      <path d="M46.5 44 L53.5 44 L53.5 51 L50 54 L46.5 51Z" fill="#e3b083" />
      <path d="M42 34 Q42 48 50 49 Q58 48 58 34 Q57 28 50 28 Q43 28 42 34Z" fill="#f6d1a9" />
      <circle cx="46.6" cy="37" r="1.1" fill="#1a1f33" />
      <circle cx="53.4" cy="37" r="1.1" fill="#1a1f33" />
      <path d="M50 37.5 L49 41 L51 41" fill="none" stroke="#c98d5f" stroke-width=".9" />
      {r === "K" ? (
        <path d="M42 39 Q43 53 50 54 Q57 53 58 39 Q56 42 53 42 Q50 40.6 47 42 Q44 42 42 39Z M47.6 44.6 L52.4 44.6 Q50 46.4 47.6 44.6Z" fill={hair} fill-rule="evenodd" />
      ) : (
        <path d="M47.6 44 Q50 46.2 52.4 44" fill="none" stroke="#b32b3f" stroke-width="1.5" stroke-linecap="round" />
      )}
      {/* Kopfbedeckung */}
      {r === "K" && (
        <>
          <path d="M39 30 L37.5 17 L43.5 23 L50 14.5 L56.5 23 L62.5 17 L61 30Z" fill={gold} />
          <path d="M39 30 L61 30 L60.7 32.8 L39.3 32.8Z" fill={robe} />
          <circle cx="50" cy="25.5" r="1.9" fill={robe} />
        </>
      )}
      {r === "Q" && (
        <>
          <path d="M41.5 30 Q50 26 58.5 30 L60 20 L54.8 24 L50 17 L45.2 24 L40 20Z" fill={gold} />
          <circle cx="50" cy="24.5" r="1.7" fill={robe} />
          <circle cx="41.5" cy="43" r="1.5" fill={gold} />
          <circle cx="58.5" cy="43" r="1.5" fill={gold} />
        </>
      )}
      {r === "J" && (
        <>
          <path d="M39 31 Q38 20 50 20 Q62 20 61 31 Q50 27 39 31Z" fill={robe} />
          <path d="M39 31 Q50 26.5 61 31 L61 33.5 Q50 29 39 33.5Z" fill={gold} />
          <path d="M58 24 Q64 15 71 17 Q69 24 60 27Z" fill={gold} />
        </>
      )}
    </g>
  );
}

function Face({ card }: { card: Card }) {
  const r = rankOf(card);
  const s = suitOf(card);
  const court = r === "J" || r === "Q" || r === "K";
  return (
    <g>
      <rect x="1" y="1" width="98" height="138" rx="9" fill="#fffdf6" stroke="#c9c2ad" stroke-width="1.5" />
      {court && (
        <>
          <rect x="26" y="13" width="48" height="114" rx="4" fill="#fbf0d2" stroke="#d9a93a" stroke-width="1.4" />
          <Court r={r} s={s} />
          <g transform="rotate(180 50 70)">
            <Court r={r} s={s} />
          </g>
          <path d="M27 70 L73 70" stroke="#d9a93a" stroke-width="1.6" />
        </>
      )}
      {r === "A" && (
        <>
          <circle cx="50" cy="70" r="27" fill="none" stroke={ink(s)} stroke-width="1" opacity=".35" />
          <circle cx="50" cy="70" r="30" fill="none" stroke={ink(s)} stroke-width="1" opacity=".2" stroke-dasharray="2 3" />
          <SuitMark s={s} x={50} y={70} k={2} />
          <SuitMark s={s} x={50} y={70} k={0.5} fill="#fffdf6" />
        </>
      )}
      {PIPS[r]?.map(([x, y]) => (
        <SuitMark key={`${x}-${y}`} s={s} x={x} y={y} k={0.72} flip={y > 70} />
      ))}
      <Corner r={r} s={s} />
      <g transform="rotate(180 50 70)">
        <Corner r={r} s={s} />
      </g>
    </g>
  );
}

/** Rückseite: Rautengitter in Goldrahmen. */
function Back() {
  const lines = Array.from({ length: 15 }, (_, i) => i * 14 - 70);
  return (
    <g>
      <rect x="1" y="1" width="98" height="138" rx="9" fill="#fffdf6" stroke="#c9c2ad" stroke-width="1.5" />
      <rect x="7" y="7" width="86" height="126" rx="5" fill="#8f1630" />
      <svg x="10" y="10" width="80" height="120" viewBox="0 0 80 120">
        <path d={lines.map((o) => `M${o} 0 l120 120 M${o + 70} 0 l-120 120`).join(" ")} stroke="#e7b94c" stroke-width="1" opacity=".55" fill="none" />
      </svg>
      <rect x="10" y="10" width="80" height="120" rx="3" fill="none" stroke="#e7b94c" stroke-width="1.6" />
      <circle cx="50" cy="70" r="17" fill="#8f1630" stroke="#e7b94c" stroke-width="2" />
      <SuitMark s="S" x={50} y={70} k={1.1} fill="#e7b94c" />
    </g>
  );
}

export function cardLabel(card: Card | null): string {
  if (!card) return t.hiddenCard;
  const r = rankOf(card);
  return `${SUIT_NAMES[suitOf(card)]} ${RANK_NAMES[r] ?? r}`;
}

/** Eine Karte; Größe kommt aus dem CSS (Seitenverhältnis 100:140). */
export function CardFace({ card }: { card: Card | null }) {
  return (
    <svg class="bj-card__svg" viewBox="0 0 100 140" role="img" aria-label={cardLabel(card)}>
      {card ? <Face card={card} /> : <Back />}
    </svg>
  );
}
