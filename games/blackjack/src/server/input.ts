// Schema der Handy-Eingaben (zod bleibt so aus den Views heraus).
import { z } from "zod";
import { MIN_BET, type BjInput } from "../shared.js";

export const BjInputSchema: z.ZodType<BjInput> = z.discriminatedUnion("type", [
  z.object({ type: z.literal("bet"), amount: z.number().int().min(0).max(1_000_000_000_000).multipleOf(MIN_BET) }),
  z.object({
    type: z.literal("act"),
    action: z.enum(["hit", "stand", "double", "split"]),
    hand: z.number().int().min(0).max(1),
    cards: z.number().int().min(1).max(21),
  }),
]);
