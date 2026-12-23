// Bild zum Rätsel, für TV und Handy gleich aufgebaut (Größen kommen aus dem jeweiligen Stylesheet über font-size).
import { t } from "../i18n/de.js";
import type { Visual } from "../shared.js";

export function VisualView({ v }: { v: Visual }) {
  if ("fig" in v) {
    const { w, h, s } = v.fig;
    return (
      <svg class="lp-fig" viewBox={`0 0 ${w} ${h}`} style={{ width: `${(w / h) * 6}em`, height: "6em" }} role="img" aria-label={t.visual}>
        {s.map((x, i) =>
          x[0] === "line" ? (
            <line key={i} x1={x[1]} y1={x[2]} x2={x[3]} y2={x[4]} />
          ) : x[0] === "circle" ? (
            <circle key={i} cx={x[1]} cy={x[2]} r={x[3]} />
          ) : (
            <text key={i} x={x[1]} y={x[2]} dy="0.35em">
              {x[3]}
            </text>
          ),
        )}
      </svg>
    );
  }
  if ("lines" in v) {
    return (
      <div class="lp-lines">
        {v.lines.map((l, i) => (
          <div key={i}>{l}</div>
        ))}
      </div>
    );
  }
  const rows = v.grid.map((r) => r.split(" "));
  // Lange Reihen etwas kleiner, damit sie auch am Handy in eine Zeile passen.
  const cols = Math.max(...rows.map((r) => r.length));
  return (
    <div class={`lp-grid ${cols > 7 ? "is-wide" : ""}`}>
      {rows.map((r, i) => (
        <div key={i} class="lp-grid__row">
          {r.map((c, j) => (
            <span key={j} class={c === "?" ? "is-gap" : ""}>
              {c}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
