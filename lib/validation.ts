import { z } from "zod";
import {
  questions,
  multi,
  exclusive,
  adult,
  getQuestionPath,
  sources,
  type Answers,
  type Question,
} from "./survey";
const keys = Object.keys(questions) as Question[];
const fields = Object.fromEntries(
  keys.map((k) => {
    const code = z.enum(
      Object.keys(questions[k].options) as [string, ...string[]],
    );
    return [
      k,
      multi(k)
        ? z
            .array(code)
            .min(1)
            .max(64)
            .refine(
              (arr) =>
                k !== "ai_tools" ||
                !arr.some(exclusive) ||
                new Set(arr).size === 1,
            )
            .transform((arr) =>
              Object.keys(questions[k].options).filter((c) => arr.includes(c)),
            )
            .optional()
        : code.optional(),
    ];
  }),
);
const comment = z
  .string()
  .max(300)
  .refine((s) => !s.includes("\0") && s.isWellFormed(), "Ogiltigt tecken.")
  .transform((s) => s.trim() || null)
  .nullish();
export const answersSchema = z
  .strictObject({
    ...fields,
    concern_comment: comment,
    future_comment: comment,
  })
  .superRefine((obj, ctx) => {
    const a = obj as Answers;
    const visible = getQuestionPath(a);
    for (const k of keys)
      if (visible.includes(k) !== (a[k] !== undefined))
        ctx.addIssue({
          code: "custom",
          path: [k],
          message: "Kontrollera frågevägen.",
        });
    if (!adult(a) && ("concern_comment" in obj || "future_comment" in obj))
      ctx.addIssue({
        code: "custom",
        message: "Kommentarer kräver angiven vuxen åldersgrupp.",
      });
  });
const session = {
  sessionId: z.uuidv4(),
  resumeToken: z.string().regex(/^[0-9a-f]{64}$/),
  surveyVersion: z.string().max(64),
};
export const startSchema = z.strictObject({
  ...session,
  source: z.enum(sources),
  mode: z.enum(["kiosk", "normal"]),
});
export const submitSchema = z.strictObject({
  ...session,
  answers: answersSchema,
});
