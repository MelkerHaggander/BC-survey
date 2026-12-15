import { expect, it } from "vitest";
import { summarize, csv, type Row } from "../../lib/analytics";
import { allowed } from "../../lib/auth";
const row = {
  created_at: new Date(),
  started_at: new Date(),
  ai_profile: "explorer",
  usage_frequency: "rarely",
  completion_time_seconds: 60,
} as Row;
it("exkluderar rätt nämnare och behåller långa pauser", () => {
  const stats = summarize(
    [
      {
        ...row,
        ai_tools: ["none"],
        cross_tool_friction: "not_switching",
        repetition_frequency: "unknown",
        concept_interest: "unknown",
      },
      {
        ...row,
        ai_tools: ["other", "claude"],
        cross_tool_friction: "always",
        repetition_frequency: "zero",
        concept_interest: "very_useful",
        completion_time_seconds: 660,
      },
    ],
    false,
  );
  expect(stats.metrics["Ofta friktion vid byte"]).toEqual({ n: 1, total: 1 });
  expect(stats.metrics["Konceptintresse"]).toEqual({ n: 1, total: 2 });
  expect(stats.metrics["Upprepning minst fyra gånger"]).toEqual({
    n: 0,
    total: 1,
  });
  expect(stats.median).toBe(360);
  expect(stats.longPauses).toBe(1);
});
it("citerar CSV och skyddar formler", () => {
  expect(
    csv([{ ...row, concern_comment: '  +1,"test"\nrad' }], true),
  ).toContain('"\'  +1,""test""\nrad"');
  expect(csv([row], false)).not.toMatch(/token|comment|session_id/);
});
it("kräver exakt stabilt tillåtet id", () => {
  process.env.ADMIN_GITHUB_IDS = "12, 340";
  expect(allowed("340")).toBe(true);
  for (const v of ["34", "user", undefined]) expect(allowed(v)).toBe(false);
});
