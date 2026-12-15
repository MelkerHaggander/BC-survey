import { beforeAll, afterAll, it, expect, vi } from "vitest";
import { randomUUID, randomBytes } from "node:crypto";
import { execFileSync } from "node:child_process";
import { scratchDatabase } from "../database.mjs";
import { db } from "../../lib/db";
import { POST as open } from "../../app/api/sessions/route";
import { POST as send } from "../../app/api/submissions/route";
import { dataset, filters } from "../../lib/report";
import { csv, summarize } from "../../lib/analytics";
import { version } from "../../lib/survey";
let scratch: Awaited<ReturnType<typeof scratchDatabase>>;
beforeAll(async () => {
  scratch = await scratchDatabase();
  process.env.DATABASE_URL = scratch.env.DATABASE_URL;
}, 30000);
afterAll(async () => {
  await db().end();
  await scratch.close();
});
const post = (fn: typeof open, b: unknown, origin = "http://localhost") =>
  fn(
    new Request("http://localhost/api", {
      method: "POST",
      headers: { "Content-Type": "application/json", origin },
      body: JSON.stringify(b),
    }),
  );
const session = () => ({
  sessionId: randomUUID(),
  resumeToken: randomBytes(32).toString("hex"),
  surveyVersion: version,
  source: "qr",
  mode: "normal",
});
const a = {
  usage_frequency: "weekly",
  ai_tools: ["other", "chatgpt", "other"],
  use_cases: ["work"],
  trust_level: "3",
  primary_concern: "none",
  repetition_frequency: "four_nineteen",
  cross_tool_friction: "often",
  future_outlook: "neutral",
  concept_interest: "somewhat_useful",
  age_group: "age_20_29",
  future_comment: "=1+1",
};
it("tom databas, parallella starter och inskickningar, beständigt resultat efter tappad kvittens", async () => {
  const f = filters(new URLSearchParams());
  expect(summarize(await dataset(f), false).completed).toBe(0);
  const s = session();
  const starts = await Promise.all([post(open, s), post(open, s)]);
  expect(starts.map((r) => r.status)).toEqual([200, 200]);
  expect(await starts[0].json()).toEqual(await starts[1].json());
  const { sessionId, resumeToken, surveyVersion } = s;
  const payload = { sessionId, resumeToken, surveyVersion, answers: a };
  for (const [patch, status] of [
    [{ resumeToken: "0".repeat(64) }, 403],
    [{ surveyVersion: "old" }, 409],
    [{ answers: { ...a, age_group: "under_16" } }, 400],
    [{ answers: { ...a, non_usage_reason: "other" } }, 400],
    [{ answers: { ...a, future_comment: "x".repeat(17000) } }, 400],
  ] as const)
    expect((await post(send, { ...payload, ...patch })).status).toBe(status);
  expect((await post(open, s, "https://other.invalid")).status).toBe(403);
  const sent = await Promise.all([post(send, payload), post(send, payload)]);
  expect(sent.map((r) => r.status)).toEqual([200, 200]);
  expect(
    (await Promise.all(sent.map((r) => r.json())))
      .map((v) => v.alreadySubmitted)
      .sort(),
  ).toEqual([false, true]);
  expect(await (await post(send, payload)).json()).toEqual({
    profileId: "mixer",
    alreadySubmitted: true,
  });
  await post(open, session());
  const all = await dataset(f);
  expect(all).toHaveLength(2);
  const stored = all.find((r) => r.created_at)!;
  expect(stored).toMatchObject({
    non_usage_reason: null,
    ai_tools: ["chatgpt", "other"],
  });
  expect(stored).not.toHaveProperty("token_hash");
  expect(stored).not.toHaveProperty("future_comment");
  const stats = summarize(all, false);
  expect(stats.completion).toEqual({ n: 1, total: 2 });
  expect(stats.metrics["Flera verktyg"]).toEqual({ n: 1, total: 1 });
  const filtered = await dataset(
    filters(new URLSearchParams("age=age_20_29&source=qr&comments=1"), true),
  );
  expect(summarize(filtered, true).completion).toBeNull();
  expect(csv(filtered, true)).toContain("'=1+1");
  expect(csv(filtered, false)).not.toContain("future_comment");
  expect(csv(filtered, true)).not.toContain(resumeToken);
  expect(
    await dataset(filters(new URLSearchParams("to=2000-01-01"))),
  ).toHaveLength(0);
  expect(() => filters(new URLSearchParams("from=2026-02-31"))).toThrow();
  await expect(
    db().query(
      "INSERT INTO survey_responses SELECT (jsonb_populate_record(r,jsonb_build_object('id',gen_random_uuid()))).* FROM survey_responses r",
    ),
  ).rejects.toMatchObject({ code: "23505" });
  await expect(
    db().query("UPDATE survey_responses SET session_id=gen_random_uuid()"),
  ).rejects.toMatchObject({ code: "23503" });
  await db().query(
    "UPDATE survey_sessions SET started_at=now()-interval '91 days' WHERE id=$1",
    [sessionId],
  );
  const purge = (...args: string[]) =>
    execFileSync(process.execPath, ["scripts/purge.mjs", ...args], {
      env: scratch.env,
      encoding: "utf8",
    });
  expect(purge()).toContain(": 1");
  expect(purge("--apply")).toContain(": 1");
  expect(await dataset(f)).toHaveLength(1);
  expect((await db().query("SELECT * FROM survey_responses")).rowCount).toBe(0);
});
it("stoppar både nya sessioner och inskickning från tidigare sessioner i stängd produktion", async () => {
  const existing = session();
  const unopened = session();
  expect((await post(open, existing)).status).toBe(200);
  const { sessionId, resumeToken, surveyVersion } = existing;
  const payload = { sessionId, resumeToken, surveyVersion, answers: a };
  try {
    vi.stubEnv("VERCEL_ENV", "production");
    for (const approval of ["no", "yes"]) {
      vi.stubEnv("LAUNCH_APPROVED", approval);
      for (const response of [
        await post(open, unopened),
        await post(send, payload),
      ]) {
        expect(response.status).toBe(503);
        expect(await response.json()).toEqual({
          error: "Enkäten är stängd för svar.",
        });
      }
    }
  } finally {
    vi.unstubAllEnvs();
  }
  expect(
    (
      await db().query("SELECT id FROM survey_sessions WHERE id=$1", [
        unopened.sessionId,
      ])
    ).rowCount,
  ).toBe(0);
  expect(
    (
      await db().query("SELECT id FROM survey_responses WHERE session_id=$1", [
        sessionId,
      ])
    ).rowCount,
  ).toBe(0);
});
it("delad trafikbudget lämnar utrymme för marknads-Wi-Fi och nekar över kvoten", async () => {
  await db().query(
    "INSERT INTO request_windows VALUES ('start',date_trunc('minute',now()),240) ON CONFLICT(endpoint) DO UPDATE SET hits=240,bucket=EXCLUDED.bucket",
  );
  expect((await post(open, session())).status).toBe(429);
});
