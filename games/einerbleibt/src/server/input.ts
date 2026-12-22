// Schema der Handy-Eingaben (zod bleibt so aus den Views heraus).
import { z } from "zod";
import { isCheckable } from "../normalize.js";
import { SEEN_MAX } from "../seen.js";
import type { EbInput } from "../shared.js";

const turn = z.number().int().min(0).max(1_000_000);

export const EbInputSchema: z.ZodType<EbInput> = z.discriminatedUnion("type", [
  // Rohtext großzügig begrenzen; der Server kürzt auf ANSWER_MAX.
  z.object({ type: z.literal("answer"), turn, text: z.string().max(200).refine(isCheckable, "Leere Antwort") }),
  z.object({ type: z.literal("pass"), turn, to: z.string().min(1).max(64) }),
  z.object({ type: z.literal("giveup"), turn }),
  z.object({
    type: z.literal("seen"),
    ids: z
      .record(z.string().regex(/^[a-z]{2,8}$/), z.array(z.number().int().min(0).max(999)).max(SEEN_MAX))
      .refine((r) => Object.keys(r).length <= 20 && Object.values(r).reduce((n, a) => n + a.length, 0) <= SEEN_MAX, "Zu viele"),
  }),
]);
