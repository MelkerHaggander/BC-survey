"use client";
import { useEffect, useState, useRef } from "react";
import { ArrowUpRight, ArrowRight, LockKeyhole } from "lucide-react";
import {
  clear,
  RequestFailure,
  readDraft,
  saveDraft,
  newDraft,
  post,
  resultKey,
} from "@/lib/client";
import Print from "../Print";
import { Frame } from "../Frame";
function landingDraft(params: URLSearchParams) {
  const d = readDraft();
  const kiosk = params.get("mode") === "kiosk";
  if (d && ((d.mode === "kiosk") !== kiosk || (kiosk && d.confirmed))) {
    clear();
    return null;
  }
  return d;
}
export default function Start({ open }: { open: boolean }) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [resume, setResume] = useState(false),
    [kiosk, setKiosk] = useState(false);
  const lock = useRef(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const params = new URLSearchParams(location.search);
      if (open) setResume(!!landingDraft(params)?.confirmed);
      setKiosk(params.get("mode") === "kiosk");
    });
    return () => cancelAnimationFrame(frame);
  }, [open]);
  async function start() {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      const params = new URLSearchParams(location.search);
      const d = landingDraft(params) ?? newDraft(params);
      sessionStorage.removeItem(resultKey);
      saveDraft(d);
      if (!d.confirmed) {
        const { sessionId, resumeToken, surveyVersion, source, mode } = d;
        await post("/api/sessions", {
          sessionId,
          resumeToken,
          surveyVersion,
          source,
          mode,
        });
      }
      saveDraft({ ...d, confirmed: true, touched: Date.now() });
      location.replace("/survey" + (d.mode === "kiosk" ? "?mode=kiosk" : ""));
    } catch (e) {
      setError(
        e instanceof RequestFailure
          ? e.message
          : e instanceof DOMException && e.name === "SecurityError"
            ? "Tillåt tillfällig lagring i fliken för att starta testet."
            : "Det gick inte att starta testet. Kontrollera anslutningen och försök igen.",
      );
      lock.current = false;
      setBusy(false);
    }
  }
  return (
    <Frame kiosk={kiosk}>
      <main className="landing">
        <div className="intro">
          <h1>
            Vilken <span>AI-typ</span>
            <br />
            är du?
          </h1>
          <p className="lead">
            Upptäck din AI-profil och hjälp oss förstå hur människor använder AI
            idag.
          </p>
          {open ? (
            <>
              <button className="primary" disabled={busy} onClick={start}>
                {busy
                  ? "Startar…"
                  : resume
                    ? "Fortsätt testet"
                    : "Starta testet"}
                <ArrowRight size={20} />
              </button>
              <span className="note">
                <LockKeyhole size={14} />
                Inget konto krävs
              </span>
              {error && <p role="alert">{error}</p>}
            </>
          ) : (
            <p className="status">
              <LockKeyhole size={16} aria-hidden="true" />
              Enkäten är stängd för svar.
            </p>
          )}
        </div>
        <aside className="art">
          <Print />
        </aside>
        <div className="consent">
          <p>
            Det är frivilligt att delta. Vi använder svaren för att förstå hur
            människor använder AI och förbättra Boring Context. Vi ber inte om
            namn eller e-post.
          </p>
          <a href={kiosk ? "/privacy?mode=kiosk" : "/privacy"}>
            Läs hur vi hanterar svaren <ArrowUpRight size={15} />
          </a>
        </div>
      </main>
    </Frame>
  );
}
