// Konstanten von „Kritzelpost“ ohne Abhängigkeiten (auch von TV/Handy importierbar).

/**
 * Farben (Index = `color` im Strich bzw. in der Füllung). Die ersten QUICK_COLORS stehen direkt in der
 * Werkzeugleiste, alle zusammen im Farbmenü (8 × 4). Der Radierer malt in der Blattfarbe (ui/canvas.ts).
 */
export const PALETTE = [
  "#1b1b1f", "#ffffff", "#e5383b", "#ff8c1a", "#f7c600", "#2bb34a", "#1f7ae0", "#8e44c9", "#8b5a2b",
  "#5c5c66", "#a3a3ad", "#dcdce2", "#ff7eb6", "#d81b78", "#8e1b24", "#ff7f6e",
  "#fff1a0", "#d4a72c", "#a6e04f", "#1e6b30", "#6b7a2a", "#7ee8c4", "#2ec4b6", "#126e82",
  "#9ed8ff", "#163a7a", "#c9a7ff", "#4b2477", "#f9d3b4", "#d9a066", "#a0643c", "#4a2a14",
] as const;
export const WHITE = 1;
export const QUICK_COLORS = 9;
/** Stiftstärken in Zeichnungseinheiten (Blatt = 1000 × 1000). */
export const SIZES = [5, 10, 18, 34, 64] as const;
export const DEFAULT_SIZE = 2;

/** Koordinatenraum der Zeichnung: ganzzahlig 0 … CANVAS_UNITS. */
export const CANVAS_UNITS = 1000;

export const DRAW_LIMITS = {
  /** Punkte (x,y-Paare) je game.input-Nachricht. 250 Paare ≈ 3 KB JSON, weit unter 16 KiB. */
  chunkPoints: 250,
  /** Punkte je Zeichnung. Kleiner als bei „Zeichnen & Raten“: Der TV bekommt bis zu vier Zeichnungen auf einmal. */
  drawingPoints: 4000,
  /** Mindestabstand (Einheiten) zwischen zwei übernommenen Punkten (Glättung am Handy). */
  minDistance: 5,
  /** Höchstens so oft pro Sekunde sendet das Handy Zeichnungsdaten. */
  sendIntervalMs: 125,
  /** Füllungen je Zeichnung (jede ist beim Rendern ein Flood-Fill über das ganze Blatt). */
  fills: 15,
  /** So viele Punkte zählt eine Füllung gegen drawingPoints. */
  fillCost: 20,
  /** Punkte einer Ellipse (Formwerkzeug). */
  ellipsePoints: 72,
} as const;

/** Höchstlänge von Sätzen und Bildbeschreibungen. */
export const TEXT_MAX = 80;
/** So viele Ideen bekommt jedes Handy zum Durchblättern. */
export const IDEAS_PER_PLAYER = 6;
