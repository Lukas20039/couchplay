// Schema der Handy-Eingaben (zod bleibt so aus den Views heraus).
import { z } from "zod";
import { CLAIMS } from "../constants.js";
import { SEEN_MAX } from "../seen.js";
import type { ZmInput } from "../shared.js";

export const ZmInputSchema: z.ZodType<ZmInput> = z.discriminatedUnion("type", [
  z.object({ type: z.literal("answer"), text: z.string().max(200).nullable() }),
  z.object({ type: z.literal("pick"), playerId: z.string().max(64).nullable() }),
  z.object({ type: z.literal("claim"), claim: z.enum(CLAIMS) }),
  z.object({ type: z.literal("decide"), doubt: z.boolean() }),
  z.object({
    type: z.literal("seen"),
    ids: z
      .record(z.string().regex(/^[a-z]{2,8}$/), z.array(z.number().int().min(0).max(999)).max(SEEN_MAX))
      .refine((r) => Object.keys(r).length <= 20 && Object.values(r).reduce((n, a) => n + a.length, 0) <= SEEN_MAX, "Zu viele"),
  }),
]);
