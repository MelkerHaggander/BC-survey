import { describe, it, expect } from "vitest";
import {
  getQuestionPath,
  getProfile,
  selectOption,
  questions,
  type Answers,
  type Question,
} from "../../lib/survey";
import { answersSchema } from "../../lib/validation";
function complete(a: Answers) {
  return Object.fromEntries(
    getQuestionPath(a).map((k) => [
      k,
      a[k] ??
        (k === "use_cases" ? ["work"] : Object.keys(questions[k].options)[0]),
    ]),
  );
}
describe("enkätversion 1", () => {
  it.each([
    ["never", undefined, 6, "observer"],
    ["daily", ["none"], 8, "everyday"],
    ["rarely", ["other"], 9, "explorer"],
    ["weekly", ["other", "claude"], 10, "mixer"],
  ] as const)("väg och profil %s", (frequency, tools, n, p) => {
    const a: Answers = {
      usage_frequency: frequency,
      ...(tools ? { ai_tools: [...tools] } : {}),
    };
    expect(getQuestionPath(a)).toHaveLength(n);
    expect(getProfile(a)).toBe(p);
    expect(answersSchema.safeParse(complete(a)).success).toBe(true);
  });
  it("rensar bakåt och uppdaterar progress", () => {
    let a = complete({
      usage_frequency: "weekly",
      ai_tools: ["other", "claude"],
    });
    a = selectOption(a, "ai_tools", "unknown");
    expect(a.ai_tools).toEqual(["unknown"]);
    expect(a.cross_tool_friction).toBeUndefined();
    expect(a.repetition_frequency).toBeUndefined();
    a = selectOption(a, "ai_tools", "other");
    expect(a.ai_tools).toEqual(["other"]);
    expect(
      selectOption(a, "usage_frequency", "never").ai_tools,
    ).toBeUndefined();
  });
  const a = complete({ usage_frequency: "never", age_group: "age_20_29" });
  it.each([
    { ai_tools: ["other"] },
    { extra: true },
    { age_group: undefined },
    { age_group: "bogus" },
    { concern_comment: "x".repeat(301) },
    ...["under_16", "age_16_17", "prefer_not"].map((age_group) => ({
      age_group,
      future_comment: "x",
    })),
  ])("avvisar ogiltiga värden", (patch) =>
    expect(answersSchema.safeParse({ ...a, ...patch }).success).toBe(false),
  );
  it("kanoniserar listor och tom fritext", () => {
    const v = complete({
      usage_frequency: "weekly",
      ai_tools: ["other", "claude", "other"],
      age_group: "age_50_plus",
    });
    expect(answersSchema.parse({ ...v, concern_comment: " " })).toMatchObject({
      ai_tools: ["claude", "other"],
      concern_comment: null,
    });
    for (const key of ["ai_tools", "use_cases"] as Question[])
      expect(answersSchema.safeParse({ ...v, [key]: ["bad"] }).success).toBe(
        false,
      );
    expect(
      answersSchema.safeParse({ ...v, ai_tools: ["none", "other"] }).success,
    ).toBe(false);
  });
});
