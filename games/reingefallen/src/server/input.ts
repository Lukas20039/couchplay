// Schema der Handy-Eingaben (zod bleibt so aus den Views heraus).
import { z } from "zod";
import { SEEN_MAX } from "../seen.js";
import type { RfInput } from "../shared.js";

const n = z.number().int().min(0).max(99);

export const RfInputSchema: z.ZodType<RfInput> = z.discriminatedUnion("type", [
  z.object({ type: z.literal("tap"), n, id: z.number().int().min(0).max(20) }),
  z.object({ type: z.literal("done"), n }),
  z.object({ type: z.literal("reset"), n }),
  z.object({
    type: z.literal("seen"),
    ids: z
      .record(z.string().regex(/^[a-z]{2,8}$/), z.array(z.number().int().min(0).max(999)).max(SEEN_MAX))
      .refine((r) => Object.keys(r).length <= 20 && Object.values(r).reduce((sum, a) => sum + a.length, 0) <= SEEN_MAX, "Zu viele"),
  }),
]);
