import { z } from "zod";
import { db } from "./db";
import { Fault } from "./http";
import { questions, sources, version } from "./survey";
import type { Row } from "./analytics";
const date = z.iso.date().optional();
export function filters(params: URLSearchParams, exporting = false) {
  const entries = [...params.entries()].filter(([, v]) => v !== "");
  if (new Set(entries.map(([k]) => k)).size !== entries.length)
    throw new Fault(400, "Dubbelt filter.");
  const f = z
    .strictObject({
      from: date,
      to: date,
      version: z.literal(version).default(version),
      source: z.enum(sources).optional(),
      age: z
        .enum(Object.keys(questions.age_group.options) as [string, ...string[]])
        .optional(),
      comments: exporting ? z.literal("1").optional() : z.never().optional(),
    })
    .parse(Object.fromEntries(entries));
  if (f.from && f.to && f.from > f.to)
    throw new Fault(400, "Kontrollera datumintervallet.");
  return f;
}
export async function dataset(f: ReturnType<typeof filters>) {
  const q = Object.keys(questions)
    .map((k) => "r." + k)
    .join(",");
  return (
    await db().query<Row>(
      `SELECT s.started_at,s.source,s.mode,s.survey_version,r.created_at,r.ai_profile,r.completion_time_seconds,${q}${f.comments ? ",r.concern_comment,r.future_comment" : ""}
 FROM survey_sessions s LEFT JOIN survey_responses r ON r.session_id=s.id WHERE s.survey_version=$1
 AND ($2::date IS NULL OR s.started_at >= ($2::date::timestamp AT TIME ZONE 'Europe/Stockholm'))
 AND ($3::date IS NULL OR s.started_at < (($3::date+1)::timestamp AT TIME ZONE 'Europe/Stockholm'))
 AND ($4::text IS NULL OR s.source=$4) AND ($5::text IS NULL OR r.age_group=$5) ORDER BY s.started_at,s.id`,
      [
        f.version,
        f.from ?? null,
        f.to ?? null,
        f.source ?? null,
        f.age ?? null,
      ],
    )
  ).rows;
}
