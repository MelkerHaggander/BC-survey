import bank from "./bank.json";
export type Question = keyof typeof bank;
export type Answers = Partial<Record<Question, string | string[]>>;
export const questions: Record<
  Question,
  { title: string; options: Record<string, string> }
> = bank;
export const version = "2026-12-market-v1";
export const sources = ["qr", "kiosk", "direct", "share"] as const;
export type Source = (typeof sources)[number];
export const multi = (key: Question) =>
  key === "ai_tools" || key === "use_cases";
export const exclusive = (code: string) =>
  code === "none" || code === "unknown";
export function toolCount(value: Answers["ai_tools"]) {
  return Array.isArray(value)
    ? new Set(value.filter((c) => !exclusive(c))).size
    : 0;
}
export function getQuestionPath(a: Answers): Question[] {
  const tail: Question[] = ["future_outlook", "concept_interest", "age_group"];
  if (a.usage_frequency === "never")
    return ["usage_frequency", "non_usage_reason", "primary_concern", ...tail];
  const path: Question[] = [
    "usage_frequency",
    "ai_tools",
    "use_cases",
    "trust_level",
    "primary_concern",
  ];
  const count = a.ai_tools?.length ? toolCount(a.ai_tools) : 2;
  if (count >= 1) path.push("repetition_frequency");
  if (count >= 2) path.push("cross_tool_friction");
  return [...path, ...tail];
}
export function prune(a: Answers): Answers {
  return Object.fromEntries(
    getQuestionPath(a)
      .filter((k) => a[k] !== undefined)
      .map((k) => [k, a[k]]),
  );
}
export function selectOption(a: Answers, k: Question, code: string): Answers {
  if (!multi(k)) return prune({ ...a, [k]: code });
  const current = a[k];
  let selected = Array.isArray(current) ? current : [];
  if (selected.includes(code)) selected = selected.filter((v) => v !== code);
  else if (k === "ai_tools" && exclusive(code)) selected = [code];
  else
    selected = [
      ...selected.filter((v) => k !== "ai_tools" || !exclusive(v)),
      code,
    ];
  return prune({ ...a, [k]: selected });
}
export const adult = (a: Answers) =>
  ["age_18_19", "age_20_29", "age_30_49", "age_50_plus"].includes(
    String(a.age_group),
  );
export const profiles = {
  observer: ["AI-observatören", "Du använder inte AI idag."],
  mixer: ["AI-mixaren", "Du kombinerar flera AI-verktyg i din vardag."],
  everyday: [
    "AI-vardagsanvändaren",
    "AI är ett återkommande inslag i din vardag.",
  ],
  explorer: [
    "AI-utforskaren",
    "Du använder AI ibland och utforskar vad tekniken kan hjälpa dig med.",
  ],
} as const;
export type Profile = keyof typeof profiles;
export function getProfile(a: Answers): Profile {
  if (a.usage_frequency === "never") return "observer";
  if (["daily", "weekly"].includes(String(a.usage_frequency)))
    return toolCount(a.ai_tools) >= 2 ? "mixer" : "everyday";
  return "explorer";
}
