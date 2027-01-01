// Jetons als Vektorgrafik: flach von oben (Tasten am Handy) und als Stapel (Einsatz am Tisch).
const COLORS: Record<number, [main: string, dark: string]> = {
  10: ["#2f78dd", "#1c4f9a"],
  50: ["#d9364e", "#931f32"],
  100: ["#2b3040", "#12151f"],
  500: ["#8446d8", "#562a94"],
  1000: ["#e0a526", "#98690c"],
};
const VALUES = [1000, 500, 100, 50, 10] as const;
const MAX_STACK = 7;

/** Betrag in möglichst wenige Jetons zerlegen, große zuerst (höchstens `max`). */
export function chipsFor(amount: number, max = MAX_STACK): number[] {
  const out: number[] = [];
  let rest = amount;
  for (const v of VALUES) {
    while (rest >= v && out.length < max) {
      out.push(v);
      rest -= v;
    }
  }
  return out;
}

export function Chip({ value }: { value: number }) {
  const [main, dark] = COLORS[value] ?? COLORS[10]!;
  return (
    <svg class="bj-chip" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="53" r="46" fill="rgba(0,0,0,.35)" />
      <circle cx="50" cy="50" r="46" fill={main} />
      <circle cx="50" cy="50" r="40.5" fill="none" stroke="#fff" stroke-width="11" stroke-dasharray="21.2 21.2" stroke-dashoffset="10.6" />
      <circle cx="50" cy="50" r="46" fill="none" stroke={dark} stroke-width="2" />
      <circle cx="50" cy="50" r="33" fill={main} stroke={dark} stroke-width="2" />
      <circle cx="50" cy="50" r="28.5" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 3" opacity=".7" />
      <text x="50" y="59.5" text-anchor="middle" font-size={value >= 1000 ? 21 : 27} font-weight="900" fill="#fff">
        {value}
      </text>
    </svg>
  );
}

/** Stapel schräg von vorne. */
export function ChipStack({ amount }: { amount: number }) {
  const chips = chipsFor(amount);
  const step = 11;
  const h = 46 + step * Math.max(0, chips.length - 1);
  return (
    <svg class="bj-stack" viewBox={`0 0 100 ${h}`} style={{ width: `${(100 / h) * 100}%` }} aria-hidden="true">
      {chips.map((v, i) => {
        const [main, dark] = COLORS[v]!;
        const y = h - 27 - i * step;
        return (
          <g key={i}>
            <path d={`M3 ${y} v9 a47 16 0 0 0 94 0 v-9Z`} fill={dark} />
            <path d={`M20 ${y + 12} v9 M50 ${y + 16} v9 M80 ${y + 12} v9`} stroke="#fff" stroke-width="10" opacity=".85" />
            <ellipse cx="50" cy={y} rx="47" ry="16" fill={main} stroke={dark} stroke-width="1.5" />
            <ellipse cx="50" cy={y} rx="40" ry="12.5" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="17 17" opacity=".9" />
            <ellipse cx="50" cy={y} rx="30" ry="9" fill={main} stroke={dark} stroke-width="1" />
          </g>
        );
      })}
    </svg>
  );
}
