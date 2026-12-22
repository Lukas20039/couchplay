// Schema der Handy-Eingaben (zod bleibt so aus den Views heraus).
// Zeichnungsdaten: Koordinaten ganzzahlig 0–1000, höchstens DRAW_LIMITS.chunkPoints Punkte je Nachricht.
import { z } from "zod";
import { CANVAS_UNITS, DRAW_LIMITS, PALETTE, SIZES } from "../constants.js";
import { SEEN_MAX } from "../seen.js";
import type { AsInput } from "../shared.js";

const Coord = z.number().int().min(0).max(CANVAS_UNITS);
const TermNo = z.number().int().min(0).max(100_000);
const StrokeId = z.number().int().min(0).max(1_000_000_000);
const Color = z.number().int().min(0).max(PALETTE.length - 1);

export const AsInputSchema: z.ZodType<AsInput> = z.discriminatedUnion("type", [
  z.object({ type: z.literal("level"), level: z.union([z.literal(1), z.literal(2), z.literal(3)]) }),
  z.object({ type: z.literal("correct"), n: TermNo, by: z.string().min(1).max(64).optional() }),
  z.object({ type: z.literal("skip"), n: TermNo }),
  z.object({ type: z.literal("report"), n: TermNo }),
  z.object({
    type: z.literal("stroke"),
    n: TermNo,
    id: StrokeId,
    color: Color,
    size: z.number().int().min(0).max(SIZES.length - 1),
    points: z
      .array(Coord)
      .min(2)
      .max(DRAW_LIMITS.chunkPoints * 2)
      .refine((p) => p.length % 2 === 0, "Punkte paarweise"),
  }),
  z.object({ type: z.literal("fill"), n: TermNo, id: StrokeId, color: Color, x: Coord, y: Coord }),
  z.object({ type: z.literal("undo"), n: TermNo }),
  z.object({ type: z.literal("clear"), n: TermNo }),
  z.object({
    type: z.literal("seen"),
    ids: z
      .record(z.string().regex(/^[a-z]{2,8}$/), z.array(z.number().int().min(0).max(999)).max(SEEN_MAX))
      .refine((r) => Object.keys(r).length <= 20 && Object.values(r).reduce((n, a) => n + a.length, 0) <= SEEN_MAX, "Zu viele"),
  }),
]);
