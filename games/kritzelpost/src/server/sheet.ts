// Serverseitiger Stand einer Zeichnung: wendet Striche, Füllungen, Rückgängig und Löschen an und hält
// dabei die Grenzen aus DRAW_LIMITS ein.
import { DRAW_LIMITS } from "../constants.js";
import { strokeCost, type KpInput, type Stroke } from "../shared.js";

export type DrawInput = Extract<KpInput, { type: "stroke" | "fill" | "undo" | "clear" }>;

export class Sheet {
  strokes: Stroke[] = [];
  nextStrokeId = 0;
  private used = new Set<number>();
  private cost = 0;

  copy(): Stroke[] {
    return this.strokes.map((s) => ({ ...s, points: s.points.slice() }));
  }

  apply(input: DrawInput): void {
    switch (input.type) {
      case "undo": {
        const removed = this.strokes.pop();
        if (removed) this.cost -= strokeCost(removed);
        return;
      }
      case "clear":
        this.strokes = [];
        this.cost = 0;
        return;
      case "fill":
        if (DRAW_LIMITS.drawingPoints - this.cost < DRAW_LIMITS.fillCost) return;
        if (this.strokes.filter((s) => s.fill).length >= DRAW_LIMITS.fills || !this.claim(input.id)) return;
        this.strokes.push({ id: input.id, color: input.color, size: 0, points: [input.x, input.y], fill: true });
        this.cost += DRAW_LIMITS.fillCost;
        return;
      case "stroke": {
        const room = DRAW_LIMITS.drawingPoints - this.cost;
        if (room <= 0) return;
        const points = input.points.slice(0, room * 2);
        const last = this.strokes.at(-1);
        if (last && !last.fill && last.id === input.id) last.points.push(...points);
        else if (this.claim(input.id)) this.strokes.push({ id: input.id, color: input.color, size: input.size, points });
        else return;
        this.cost += points.length / 2;
      }
    }
  }

  /** Jede ID nur einmal: Nachzügler eines rückgängig gemachten Strichs zählen nicht. */
  private claim(id: number): boolean {
    if (this.used.has(id)) return false;
    this.used.add(id);
    this.nextStrokeId = Math.max(this.nextStrokeId, id + 1);
    return true;
  }
}
