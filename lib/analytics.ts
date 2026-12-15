import {
  questions,
  profiles,
  toolCount,
  type Question,
  type Answers,
} from "./survey";
export type Row = Answers & {
  started_at: Date;
  created_at: Date | null;
  source: string;
  mode: string;
  survey_version: string;
  ai_profile: keyof typeof profiles | null;
  completion_time_seconds: number | null;
  concern_comment?: string | null;
  future_comment?: string | null;
};
export const ratio = (n: number, total: number) => ({ n, total });
const interested = (r: Row) =>
  ["somewhat_useful", "very_useful"].includes(String(r.concept_interest));
export function summarize(rows: Row[], ageFiltered: boolean) {
  const done = rows.filter((r) => r.created_at),
    keys = Object.keys(questions) as Question[];
  const metrics = (group: Row[], predicate: (r: Row) => boolean) =>
    ratio(group.filter(predicate).length, group.length);
  const valid = (key: Question, exclude: string[] = []) =>
    done.filter((r) => r[key] != null && !exclude.includes(String(r[key])));
  const bars = keys.map((key) => {
    const group = valid(key);
    return {
      key,
      title: questions[key].title,
      total: group.length,
      points: Object.entries(questions[key].options).map(([code, label]) => ({
        label,
        n: group.filter((r) =>
          Array.isArray(r[key]) ? r[key].includes(code) : r[key] === code,
        ).length,
      })),
    };
  });
  const profileBars = {
    key: "ai_profile",
    title: "AI-profiler",
    total: done.length,
    points: Object.entries(profiles).map(([id, [label]]) => ({
      label,
      n: done.filter((r) => r.ai_profile === id).length,
    })),
  };
  const times = done
    .map((r) => Number(r.completion_time_seconds))
    .sort((a, b) => a - b);
  const mid = Math.floor(times.length / 2);
  const cross = (key: Question) =>
    Object.entries(questions[key].options).map(([code, label]) => ({
      label,
      ...metrics(
        done.filter((r) => r[key] === code),
        interested,
      ),
    }));
  return {
    started: ageFiltered ? null : rows.length,
    completed: done.length,
    completion: ageFiltered ? null : ratio(done.length, rows.length),
    median: times.length
      ? (times[mid] + times[Math.floor((times.length - 1) / 2)]) / 2
      : null,
    longPauses: times.filter((t) => t > 600).length,
    metrics: {
      "Dagliga användare": metrics(
        valid("usage_frequency"),
        (r) => r.usage_frequency === "daily",
      ),
      "Flera verktyg": metrics(
        done.filter((r) => toolCount(r.ai_tools) > 0),
        (r) => toolCount(r.ai_tools) >= 2,
      ),
      "Upprepning minst fyra gånger": metrics(
        valid("repetition_frequency", ["unknown"]),
        (r) =>
          ["four_nineteen", "twenty_plus"].includes(
            String(r.repetition_frequency),
          ),
      ),
      "Ofta friktion vid byte": metrics(
        valid("cross_tool_friction", ["unknown", "not_switching"]),
        (r) => ["often", "always"].includes(String(r.cross_tool_friction)),
      ),
      Konceptintresse: metrics(valid("concept_interest"), interested),
    },
    bars: [...bars, profileBars],
    cross: {
      Användningsfrekvens: cross("usage_frequency"),
      Upprepning: cross("repetition_frequency"),
      Verktygsbyte: cross("cross_tool_friction"),
    },
  };
}
export type Stats = ReturnType<typeof summarize>;
export function csv(rows: Row[], comments: boolean) {
  const fields: (keyof Row)[] = [
    "started_at",
    "created_at",
    "source",
    "mode",
    "survey_version",
    ...(Object.keys(questions) as Question[]),
    "ai_profile",
    "completion_time_seconds",
    ...(comments ? (["concern_comment", "future_comment"] as const) : []),
  ];
  function quote(value: unknown) {
    const raw =
      value instanceof Date
        ? value.toISOString()
        : Array.isArray(value)
          ? value.join("|")
          : String(value ?? "");
    const safe = /^\s*[=+@\-]|^[\t\r\n]/u.test(raw) ? "'" + raw : raw;
    return '"' + safe.replaceAll('"', '""') + '"';
  }
  return (
    "\uFEFF" +
    [
      fields.map(quote).join(","),
      ...rows
        .filter((r) => r.created_at)
        .map((r) => fields.map((k) => quote(r[k])).join(",")),
    ].join("\r\n") +
    "\r\n"
  );
}
