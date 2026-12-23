// Schema der Handy-Eingaben (zod bleibt so aus den Views heraus).
import { z } from "zod";
import { SEEN_MAX } from "../seen.js";
import type { LpInput } from "../shared.js";

export const LpInputSchema: z.ZodType<LpInput> = z.discriminatedUnion("type", [
  z.object({ type: z.literal("choice"), index: z.number().int().min(0).max(9) }),
  z.object({ type: z.literal("text"), text: z.string().max(200) }),
  z.object({ type: z.literal("joker") }),
  z.object({
    type: z.literal("seen"),
    ids: z
      .record(z.string().regex(/^[a-z]{2,8}$/), z.array(z.number().int().min(0).max(999)).max(SEEN_MAX))
      .refine((r) => Object.keys(r).length <= 20 && Object.values(r).reduce((n, a) => n + a.length, 0) <= SEEN_MAX, "Zu viele"),
  }),
]);
