"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Minus,
  Plus,
  ChevronRight,
} from "lucide-react";
import OptionIcon from "./OptionIcon";
import { Frame } from "../Frame";
import {
  readDraft,
  clear,
  saveDraft,
  home,
  post,
  resultKey,
  type Draft,
} from "@/lib/client";
import {
  questions,
  getQuestionPath,
  multi,
  adult,
  selectOption,
  profiles,
} from "@/lib/survey";
const activityTime = () => Date.now();
export default function Survey() {
  const [d, setDraft] = useState<Draft | null>(null),
    [busy, setBusy] = useState(false),
    [warning, setWarning] = useState(false),
    [offline, setOffline] = useState(false),
    [error, setError] = useState(""),
    [expanded, expand] = useState(false);
  const [concern, setConcern] = useState(""),
    [future, setFuture] = useState("");
  const lock = useRef(false),
    dialog = useRef<HTMLDialogElement>(null),
    heading = useRef<HTMLLegendElement>(null);
  useEffect(() => {
    const draft = readDraft();
    if (!draft?.confirmed) {
      location.replace(
        home(new URLSearchParams(location.search).get("mode") === "kiosk"),
      );
      return;
    }
    const frame = requestAnimationFrame(() => {
      setDraft(draft);
      setOffline(!navigator.onLine);
    });
    const net = () => setOffline(!navigator.onLine);
    window.addEventListener("online", net);
    window.addEventListener("offline", net);
    const restored = (e: PageTransitionEvent) => {
      if (e.persisted) location.reload();
    };
    window.addEventListener("pageshow", restored);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("online", net);
      window.removeEventListener("offline", net);
      window.removeEventListener("pageshow", restored);
    };
  }, []);
  const kiosk = d?.mode === "kiosk";
  useEffect(() => {
    if (!kiosk) return;
    const touch = () => {
      const current = readDraft();
      if (current) {
        saveDraft({ ...current, touched: activityTime() });
        setWarning(false);
      }
    };
    const tick = setInterval(() => {
      if (lock.current) return;
      const current = readDraft();
      if (!current) {
        clear();
        location.replace(home(true));
        return;
      }
      setWarning(Date.now() - current.touched >= 105000);
    }, 500);
    window.addEventListener("pointerdown", touch);
    window.addEventListener("keydown", touch);
    window.addEventListener("input", touch);
    return () => {
      clearInterval(tick);
      window.removeEventListener("pointerdown", touch);
      window.removeEventListener("keydown", touch);
      window.removeEventListener("input", touch);
    };
  }, [kiosk]);
  useEffect(() => {
    heading.current?.focus();
  }, [d?.step, expanded]);
  if (!d)
    return (
      <Frame>
        <main aria-busy="true">Öppnar enkäten…</main>
      </Frame>
    );
  const current = d,
    path = getQuestionPath(d.answers),
    key = path[d.step],
    q = questions[key],
    value = d.answers[key],
    last = d.step === path.length - 1,
    canComment = last && adult(d.answers);
  function updateDraft(patch: Partial<Draft>) {
    const next = { ...current, ...patch, touched: activityTime() };
    saveDraft(next);
    setDraft(next);
    setError("");
  }
  function reset() {
    clear();
    location.replace(home(kiosk));
  }
  async function submit(skip: boolean) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      const { sessionId, resumeToken, surveyVersion, answers } = current;
      const data = await post("/api/submissions", {
        sessionId,
        resumeToken,
        surveyVersion,
        answers:
          expanded && !skip
            ? { ...answers, concern_comment: concern, future_comment: future }
            : answers,
      });
      if (!Object.hasOwn(profiles, data.profileId)) throw Error();
      clear();
      sessionStorage.setItem(resultKey, data.profileId);
      location.replace("/result" + (kiosk ? "?mode=kiosk" : ""));
    } catch (e) {
      setError(
        "Vi kunde inte bekräfta att ditt svar sparades. Försök igen." +
          (e instanceof Error && e.message.includes("många")
            ? " " + e.message
            : ""),
      );
      lock.current = false;
      setBusy(false);
    }
  }
  function advance() {
    if (!value?.length) {
      setError(
        multi(key)
          ? "Välj minst ett alternativ för att fortsätta."
          : "Välj ett alternativ för att fortsätta.",
      );
      heading.current?.focus();
      return;
    }
    if (last) {
      void submit(!expanded);
      return;
    }
    updateDraft({ step: current.step + 1 });
  }
  function back() {
    if (expanded) {
      expand(false);
      return;
    }
    updateDraft({ step: Math.max(0, current.step - 1) });
  }
  return (
    <Frame kiosk={kiosk}>
      <main className="flow">
        <div className="nav">
          <button disabled={busy || (!d.step && !expanded)} onClick={back}>
            <ArrowLeft />
            Tillbaka
          </button>
          <button disabled={busy} onClick={() => dialog.current?.showModal()}>
            Avsluta
          </button>
        </div>
        <div className="step">
          {expanded
            ? "Frivilliga kommentarer"
            : `Fråga ${d.step + 1} av ${path.length}`}
        </div>
        <progress value={d.step + 1} max={path.length} aria-label="Framsteg" />
        {offline && (
          <p role="status">
            Ingen anslutning – dina val finns kvar på den här enheten
          </p>
        )}
        {warning && (
          <div role="alert">
            Enkäten stängs snart på grund av inaktivitet.{" "}
            <button onClick={() => updateDraft({})}>Fortsätt svara</button>
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            advance();
          }}
        >
          <fieldset disabled={busy}>
            <legend ref={heading} tabIndex={-1}>
              <h1>{expanded ? "Utveckla mina svar" : q.title}</h1>
            </legend>
            {expanded ? (
              <>
                <p>
                  Skriv inte namn, kontaktuppgifter eller annan personlig
                  information.
                </p>
                {(
                  [
                    [
                      concern,
                      setConcern,
                      "Vill du berätta mer om den största nackdelen eller risken med AI?",
                    ],
                    [
                      future,
                      setFuture,
                      "Hur tror du att AI kommer att förändra ditt liv?",
                    ],
                  ] as const
                ).map(([v, set, label]) => (
                  <label className="comment" key={label}>
                    {label}
                    <textarea
                      maxLength={300}
                      value={v}
                      onChange={(e) => set(e.target.value)}
                    />
                    <small>{v.length} / 300</small>
                  </label>
                ))}
              </>
            ) : (
              <>
                <p className="hint">
                  {multi(key)
                    ? "Du kan välja flera alternativ."
                    : "Välj ett alternativ."}
                </p>
                <div
                  className={
                    "choices " + (key === "trust_level" ? "scale" : "")
                  }
                >
                  {Object.entries(q.options).map(([code, label]) => {
                    const selected = Array.isArray(value)
                      ? value.includes(code)
                      : value === code;
                    return (
                      <label
                        key={code}
                        className={"choice " + (selected ? "selected" : "")}
                      >
                        <input
                          name={key}
                          type={multi(key) ? "checkbox" : "radio"}
                          checked={selected}
                          value={code}
                          onChange={() => {
                            updateDraft({
                              answers: selectOption(d.answers, key, code),
                            });
                            if (key === "age_group") {
                              setConcern("");
                              setFuture("");
                            }
                          }}
                        />
                        {key === "trust_level" && code !== "unknown" && (
                          <b>{code}</b>
                        )}
                        <OptionIcon question={key} code={code} />
                        {label}
                      </label>
                    );
                  })}
                </div>
              </>
            )}
          </fieldset>
          {error && <p role="alert">{error}</p>}
          {canComment && !expanded && (
            <button
              type="button"
              className="secondary wide"
              disabled={busy}
              onClick={() => expand(true)}
            >
              <Plus />
              Utveckla mina svar (frivilligt)
            </button>
          )}
          <button type="submit" className="primary wide" disabled={busy}>
            {busy
              ? "Skickar…"
              : last
                ? canComment && !expanded
                  ? "Hoppa över och skicka in"
                  : "Skicka in"
                : "Fortsätt"}
            {last ? <Check /> : <ArrowRight />}
          </button>
          {expanded && (
            <button
              type="button"
              className="secondary wide"
              disabled={busy}
              onClick={() => submit(true)}
            >
              Hoppa över och skicka in <ChevronRight />
            </button>
          )}
        </form>
        <dialog ref={dialog} aria-labelledby="exit-title">
          <h2 id="exit-title">Avsluta testet?</h2>
          <p>Dina val på den här enheten raderas.</p>
          <button className="primary" onClick={() => dialog.current?.close()}>
            Fortsätt svara
          </button>
          <button onClick={reset}>
            <Minus />
            Avsluta och radera
          </button>
        </dialog>
      </main>
    </Frame>
  );
}
