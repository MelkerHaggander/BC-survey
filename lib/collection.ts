import { createHash, timingSafeEqual } from "node:crypto";
import { transaction } from "./db";
import { Fault } from "./http";
import { startSchema, submitSchema } from "./validation";
import {
  version,
  getProfile,
  questions,
  type Answers,
  type Question,
} from "./survey";
const hash = (token: string) =>
  createHash("sha256").update(Buffer.from(token, "hex")).digest("hex");
function checkVersion(v: string) {
  if (v !== version) throw new Fault(409, "Enkätversionen stämmer inte.");
}
function authorize(
  row: { token_hash: string; survey_version: string } | undefined,
  token: string,
) {
  if (
    !row ||
    !timingSafeEqual(Buffer.from(row.token_hash), Buffer.from(hash(token)))
  )
    throw new Fault(403, "Sessionen kunde inte verifieras.");
  checkVersion(row.survey_version);
}
export async function start(input: unknown) {
  const s = startSchema.parse(input);
  checkVersion(s.surveyVersion);
  return transaction(async (c) => {
    await c.query(
      "INSERT INTO survey_sessions(id,token_hash,survey_version,source,mode) VALUES($1,$2,$3,$4,$5) ON CONFLICT(id) DO NOTHING",
      [s.sessionId, hash(s.resumeToken), version, s.source, s.mode],
    );
    const {
      rows: [row],
    } = await c.query(
      "SELECT started_at,token_hash,survey_version,source,mode FROM survey_sessions WHERE id=$1 FOR SHARE",
      [s.sessionId],
    );
    authorize(row, s.resumeToken);
    if (row.source !== s.source || row.mode !== s.mode)
      throw new Fault(409, "Sessionens kanal eller läge har ändrats.");
    return { sessionId: s.sessionId, startedAt: row.started_at };
  });
}
export async function submit(input: unknown) {
  const s = submitSchema.parse(input);
  checkVersion(s.surveyVersion);
  return transaction(async (c) => {
    const {
      rows: [session],
    } = await c.query(
      "SELECT token_hash,survey_version,started_at FROM survey_sessions WHERE id=$1 FOR UPDATE",
      [s.sessionId],
    );
    authorize(session, s.resumeToken);
    const {
      rows: [existing],
    } = await c.query(
      "SELECT ai_profile FROM survey_responses WHERE session_id=$1",
      [s.sessionId],
    );
    if (existing)
      return { profileId: existing.ai_profile, alreadySubmitted: true };
    const a = s.answers as Answers & {
      concern_comment?: string | null;
      future_comment?: string | null;
    };
    const keys = Object.keys(questions) as Question[];
    const cols = [
      "session_id",
      "survey_version",
      "ai_profile",
      ...keys,
      "concern_comment",
      "future_comment",
    ];
    const profile = getProfile(a);
    const values = [
      s.sessionId,
      version,
      profile,
      ...keys.map((k) => a[k] ?? null),
      a.concern_comment ?? null,
      a.future_comment ?? null,
    ];
    await c.query(
      "INSERT INTO survey_responses(" +
        cols.join(",") +
        ",completion_time_seconds) VALUES(" +
        values.map((_, i) => "$" + (i + 1)).join(",") +
        ",GREATEST(0,FLOOR(EXTRACT(EPOCH FROM clock_timestamp()-$" +
        (values.length + 1) +
        "::timestamptz))) )",
      [...values, session.started_at],
    );
    return { profileId: profile, alreadySubmitted: false };
  });
}
