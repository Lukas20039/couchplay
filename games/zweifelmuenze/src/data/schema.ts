// Format der Fragen: je Zeile „Frage? = Antwort | weitere gültige Antwort ! Verwechslung | Verwechslung“.
// Die erste Antwort ist die Anzeigeform. Verwechslungen gelten trotz Tippfehler-Toleranz nie als richtig.
// Die ID ergibt sich aus der Zeilennummer: neue Fragen deshalb nur ANHÄNGEN (Wiederholungsschutz der Handys).
import { z } from "zod";
import { ANSWER_MAX, CATEGORY_IDS, CATEGORY_PREFIX, type CategoryId } from "../constants.js";

export const QUESTION_MAX = 120;

const Answer = z.string().min(1).max(ANSWER_MAX);
const QuestionSchema = z.object({
  id: z.string().regex(/^[a-z]{3}-\d{3}$/),
  category: z.enum(CATEGORY_IDS),
  text: z.string().min(10).max(QUESTION_MAX).endsWith("?"),
  answers: z.array(Answer).min(1),
  confusions: z.array(Answer),
});
export type Question = z.infer<typeof QuestionSchema>;

const list = (s: string | undefined): string[] => (s === undefined ? [] : s.split("|").map((x) => x.trim()));

export function toQuestions(category: CategoryId, raw: string): Question[] {
  return raw
    .trim()
    .split("\n")
    .map((line, i) => {
      const [text = "", right = ""] = line.split(" = ");
      const [answers, confusions] = right.split(" ! ");
      return QuestionSchema.parse({
        id: `${CATEGORY_PREFIX[category]}-${String(i + 1).padStart(3, "0")}`,
        category,
        text: text.trim(),
        answers: list(answers),
        confusions: list(confusions),
      });
    });
}
