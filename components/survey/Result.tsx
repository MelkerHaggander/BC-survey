"use client";
import { useEffect, useState } from "react";
import { Share2, ArrowUpRight, Check } from "lucide-react";
import { Frame } from "../Frame";
import { home, clear, readProfile } from "@/lib/client";
import { profiles, type Profile } from "@/lib/survey";
import ProfileSymbol from "./ProfileSymbol";
export default function Result() {
  const [p, setP] = useState<Profile | null>(null),
    [k, setK] = useState(false),
    [message, setMessage] = useState(""),
    [celebrate, setCelebrate] = useState(false);
  useEffect(() => {
    const kiosk = new URLSearchParams(location.search).get("mode") === "kiosk";
    const id = readProfile();
    if (!id) {
      location.replace(home(kiosk));
      return;
    }
    const frame = requestAnimationFrame(() => {
      setK(kiosk);
      setP(id);
      if (!history.state?.celebrated) {
        setCelebrate(true);
        history.replaceState({ ...history.state, celebrated: true }, "");
      }
    });
    const back = (e: PageTransitionEvent) => {
      if (e.persisted) location.reload();
    };
    window.addEventListener("pageshow", back);
    const deadline = history.state?.resetAt ?? Date.now() + 30000;
    history.replaceState({ ...history.state, resetAt: deadline }, "");
    const t = kiosk
      ? setTimeout(
          () => {
            clear();
            location.replace(home(true));
          },
          Math.max(0, deadline - Date.now()),
        )
      : undefined;
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(t);
      window.removeEventListener("pageshow", back);
    };
  }, []);
  if (!p)
    return (
      <Frame>
        <main>Öppnar resultatet…</main>
      </Frame>
    );
  const [name, desc] = profiles[p];
  async function share() {
    const url = new URL(
      "/?source=share",
      process.env.NEXT_PUBLIC_SITE_URL || location.origin,
    ).href;
    try {
      if (navigator.share) {
        await navigator.share({ text: name, url });
      } else {
        await navigator.clipboard.writeText(name + " " + url);
        setMessage("Profilen och länken har kopierats.");
      }
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "AbortError"))
        setMessage(name + " " + url);
    }
  }
  return (
    <Frame kiosk={k}>
      <main className="flow result">
        <div className="status">
          <Check />
          Svaret är sparat
        </div>
        <div className="profile-art">
          <ProfileSymbol profile={p} />
          {celebrate && (
            <div className="confetti" aria-hidden>
              {Array.from({ length: 8 }, (_, i) => (
                <i
                  key={i}
                  style={{
                    transform: "rotate(" + i * 45 + "deg) translateY(-65px)",
                  }}
                />
              ))}
            </div>
          )}
        </div>
        <h1>{name}</h1>
        <p className="lead">{desc}</p>
        <p>
          Tack för att du delade med dig! Din profil är en lekfull
          sammanfattning av dina svar.
        </p>
        <button className="primary wide" onClick={share}>
          Dela min profil <Share2 />
        </button>
        <p role="status">{message}</p>
        {process.env.NEXT_PUBLIC_PRODUCT_URL && (
          <a
            className="button secondary wide"
            href={process.env.NEXT_PUBLIC_PRODUCT_URL}
          >
            Besök Boring Context <ArrowUpRight />
          </a>
        )}
        <button
          className="secondary wide"
          onClick={() => {
            clear();
            location.replace(home(k));
          }}
        >
          {k ? "Nästa deltagare" : "Till startsidan"}
        </button>
        {k && <small>Startsidan öppnas automatiskt efter 30 sekunder.</small>}
      </main>
    </Frame>
  );
}
