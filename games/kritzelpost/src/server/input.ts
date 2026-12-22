// Schema der Handy-Eingaben (zod bleibt so aus den Views heraus).
import { z } from "zod";
import { CANVAS_UNITS, DRAW_LIMITS, PALETTE, SIZES, TEXT_MAX } from "../constants.js";
import type { KpInput } from "../shared.js";

const Coord = z.number().int().min(0).max(CANVAS_UNITS);
const StrokeId = z.number().int().min(0).max(1_000_000_000);
const Color = z
  .number()
  .int()
  .min(0)
  .max(PALETTE.length - 1);

export const KpInputSchema: z.ZodType<KpInput> = z.discriminatedUnion("type", [
  z.object({ type: z.literal("text"), text: z.string().max(TEXT_MAX) }),
  z.object({
    type: z.literal("stroke"),
    id: StrokeId,
    color: Color,
    size: z
      .number()
      .int()
      .min(0)
      .max(SIZES.length - 1),
    points: z
      .array(Coord)
      .min(2)
      .max(DRAW_LIMITS.chunkPoints * 2)
      .refine((p) => p.length % 2 === 0, "Punkte paarweise"),
  }),
  z.object({ type: z.literal("fill"), id: StrokeId, color: Color, x: Coord, y: Coord }),
  z.object({ type: z.literal("undo") }),
  z.object({ type: z.literal("clear") }),
  z.object({ type: z.literal("done") }),
  z.object({ type: z.literal("vote"), step: z.number().int().min(0).max(7) }),
]);

/** Steuerzeichen und Mehrfach-Leerraum entfernen. */
export const cleanText = (raw: string): string =>
  raw
    .replace(/[\p{Cc}\p{Zl}\p{Zp}]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
