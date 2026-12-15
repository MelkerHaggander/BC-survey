"use client";
import {
  version,
  getQuestionPath,
  sources,
  type Source,
  type Profile,
  profiles,
  type Answers,
} from "./survey";
export const draftKey = "bc.survey.v1";
export const resultKey = "bc.profile.v1";
export type Draft = {
  sessionId: string;
  resumeToken: string;
  surveyVersion: string;
  source: Source;
  mode: "normal" | "kiosk";
  confirmed: boolean;
  answers: Answers;
  step: number;
  touched: number;
};
export function clear() {
  sessionStorage.removeItem(draftKey);
  sessionStorage.removeItem(resultKey);
}
export function readDraft(): Draft | null {
  try {
    const d = JSON.parse(sessionStorage.getItem(draftKey) ?? "null");
    if (!d) return null;
    if (
      d.surveyVersion !== version ||
      !d.sessionId ||
      !d.resumeToken ||
      typeof d.answers !== "object" ||
      d.answers === null ||
      Array.isArray(d.answers) ||
      !Number.isInteger(d.step) ||
      d.step < 0 ||
      d.step >= getQuestionPath(d.answers).length ||
      !Number.isFinite(d.touched) ||
      (d.mode === "kiosk" && Date.now() - d.touched >= 120000)
    ) {
      clear();
      return null;
    }
    return d;
  } catch {
    return null;
  }
}
export const saveDraft = (d: Draft) =>
  sessionStorage.setItem(draftKey, JSON.stringify(d));
export function newDraft(params: URLSearchParams): Draft {
  const kiosk = params.get("mode") === "kiosk";
  const source = params.get("source") as Source;
  return {
    sessionId: crypto.randomUUID(),
    resumeToken: Array.from(crypto.getRandomValues(new Uint8Array(32)), (v) =>
      v.toString(16).padStart(2, "0"),
    ).join(""),
    surveyVersion: version,
    source: kiosk ? "kiosk" : sources.includes(source) ? source : "direct",
    mode: kiosk ? "kiosk" : "normal",
    confirmed: false,
    answers: {},
    step: 0,
    touched: Date.now(),
  };
}
export function home(kiosk: boolean) {
  return kiosk ? "/?mode=kiosk&source=kiosk" : "/";
}
export function readProfile(): Profile | null {
  const p = sessionStorage.getItem(resultKey);
  return p && Object.hasOwn(profiles, p) ? (p as Profile) : null;
}
export class RequestFailure extends Error {}
export async function post(url: string, body: unknown) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) {
    const data = await response.json();
    throw new RequestFailure(data.error || "Försök igen.");
  }
  return response.json();
}
