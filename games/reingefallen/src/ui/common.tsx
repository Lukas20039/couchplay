// Gemeinsame UI-Bausteine für TV- und Controller-View: Farben, Stil-Injektion, Serverzeit, Fangeisen.
import { useEffect, useState } from "preact/hooks";

export { avatarEmoji } from "@couchplay/protocol";

const FALLBACK = ["#ff4d4d", "#4da6ff", "#4dff88", "#ffd24d", "#c34dff", "#ff9f4d", "#4dfff0", "#ff4dc4"];
export const playerColor = (color: number): string => `var(--p${color % 8}, ${FALLBACK[color % 8]})`;

/** Fügt ein Stylesheet einmalig in <head> ein (robust gegen Tree-Shaking von CSS-Importen). */
export function ensureStyles(id: string, css: string): void {
  if (typeof document === "undefined" || document.getElementById(id)) return;
  const el = document.createElement("style");
  el.id = id;
  el.textContent = css;
  document.head.appendChild(el);
}

/** Serverzeit, die alle `intervalMs` neu gerendert wird (nur solange `active`). */
export function useServerNow(serverNow: () => number, active: boolean, intervalMs = 250): number {
  const [now, setNow] = useState(serverNow);
  useEffect(() => {
    setNow(serverNow());
    if (!active) return;
    const id = setInterval(() => setNow(serverNow()), intervalMs);
    return () => clearInterval(id);
  }, [active, serverNow, intervalMs]);
  return now;
}

export const secondsLeft = (endsAt: number, now: number): number => Math.max(0, Math.ceil((endsAt - now) / 1000));

/** 0 → 1 zwischen from und to (geklemmt). */
export const progress = (now: number, from: number, to: number): number => (to <= from ? 1 : Math.min(1, Math.max(0, (now - from) / (to - from))));


/** Fangeisen als Ring aus zwei Bügeln mit Zähnen nach innen; `shut` lässt ihn einmal zuschnappen. */
export function Jaws({ shut }: { shut: boolean }) {
  return (
    <svg class={`rf-jaws ${shut ? "is-shut" : ""}`} viewBox="0 0 100 100" aria-hidden="true">
      <path class="rf-jaws__top" d={JAW} />
      <g transform="rotate(180 50 50)">
        <path class="rf-jaws__top" d={JAW} />
      </g>
    </svg>
  );
}

/** Oberer Halbring: außen glatt, innen sieben Zähne. */
const JAW = ((): string => {
  const at = (r: number, deg: number): string => {
    const a = (deg * Math.PI) / 180;
    return `${(50 + r * Math.cos(a)).toFixed(1)} ${(50 - r * Math.sin(a)).toFixed(1)}`;
  };
  const teeth = 7;
  const step = 176 / teeth;
  let d = `M${at(49, 178)} A49 49 0 0 1 ${at(49, 2)} L${at(43, 2)}`;
  for (let i = 0; i < teeth; i++) d += ` L${at(33, 2 + (i + 0.5) * step)} L${at(43, 2 + (i + 1) * step)}`;
  return `${d} Z`;
})();

/** Stil des Fangeisens (TV und Handy). Einmaliges Zuschnappen, kein Blinken. */
export const JAWS_CSS = /* css */ `
.rf-jaws { position: absolute; top: 0; left: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
.rf-jaws path { fill: #ff7a45; stroke: #16180f; stroke-width: 1.5; stroke-linejoin: round; }
.rf-jaws.is-shut .rf-jaws__top { animation: rf-snap 0.45s cubic-bezier(.6,0,.9,.4) 0.25s both; }
@keyframes rf-snap { from { transform: translateY(-34px); opacity: 0; } 40% { opacity: 1; } to { transform: none; opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .rf-jaws.is-shut .rf-jaws__top { animation: none; } }
`;
