"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from "recharts";
import { questions, version } from "@/lib/survey";
import type { Stats } from "@/lib/analytics";
const pct = (n: number, total: number) =>
  total ? Math.round((n / total) * 100) + " %" : "–";
export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null),
    [query, setQuery] = useState(""),
    [revision, refresh] = useState(0),
    [error, setError] = useState(""),
    [comments, setComments] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    const abort = new AbortController();
    fetch("/api/admin/stats?" + query, {
      cache: "no-store",
      signal: abort.signal,
    })
      .then(async (res) => {
        if (!res.ok) throw Error();
        const v = await res.json();
        if (!abort.signal.aborted) setStats(v);
      })
      .catch(() => {
        if (!abort.signal.aborted) setError("Statistiken kunde inte hämtas.");
      });
    return () => abort.abort();
  }, [query, revision]);
  function update() {
    setStats(null);
    setError("");
    setQuery(
      new URLSearchParams(
        Array.from(new FormData(form.current!), ([key, v]) => [key, String(v)]),
      ).toString(),
    );
    refresh((n) => n + 1);
  }
  return (
    <main className="dashboard">
      <Link href="/api/auth/signout" prefetch={false}>
        Logga ut
      </Link>
      <h1>Enkätöversikt</h1>
      <form
        ref={form}
        onSubmit={(e) => {
          e.preventDefault();
          update();
        }}
      >
        <label>
          Från
          <input type="date" name="from" />
        </label>
        <label>
          Till
          <input type="date" name="to" />
        </label>
        <label>
          Version
          <select name="version">
            <option>{version}</option>
          </select>
        </label>
        <label>
          Källa
          <select name="source">
            <option value="">Alla</option>
            {Object.entries({
              qr: "QR",
              kiosk: "Kiosk",
              direct: "Direkt",
              share: "Delning",
            }).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <label>
          Ålder
          <select name="age">
            <option value="">Alla</option>
            {Object.entries(questions.age_group.options).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <button className="primary">Uppdatera</button>
      </form>
      {error && <p role="alert">{error}</p>}
      {stats && (
        <>
          <h2>Insamling</h2>
          <p>
            Startdatum i Europe/Stockholm. Sessioner kan fortfarande pågå.
            Bekvämlighetsurval bland marknadsbesökare och delade länkar.
          </p>
          {stats.completed === 0 && <p>Inga svar ännu.</p>}
          {stats.completed < 10 && (
            <p className="status">Litet urval. Tolka andelarna försiktigt.</p>
          )}
          <dl>
            {Object.entries({
              Påbörjade:
                stats.started ?? "Ålder saknas för ofullständiga sessioner",
              Slutförda: stats.completed,
              Slutförandegrad: stats.completion
                ? pct(stats.completion.n, stats.completion.total)
                : "Ej tillämpligt",
              "Median svarstid":
                stats.median === null ? "–" : stats.median + " s",
              "Svar över 10 minuter (ingår)": stats.longPauses,
              ...Object.fromEntries(
                Object.entries(stats.metrics).map(([k, { n, total }]) => [
                  k,
                  pct(n, total) + " · " + n + " / " + total,
                ]),
              ),
            }).map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <p>
            Flersvar kan summera till mer än 100 %. Upprepning räknas bland
            kända antal. Bytesfriktion räknas bland personer som byter och anger
            frekvens. Konceptintresse är hypotetiskt.
          </p>
          <div className="graphs">
            {stats.bars.map((b) => (
              <section key={b.key}>
                <h3>{b.title}</h3>
                <small>{b.total} svar</small>
                <div aria-hidden="true">
                  <ResponsiveContainer width="100%" height={75}>
                    <BarChart data={b.points}>
                      <XAxis dataKey="label" hide />
                      <YAxis hide />
                      <Bar dataKey="n" fill="var(--ink)" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                {b.points.map((p) => (
                  <div className="statline" key={p.label}>
                    <span>{p.label}</span>
                    <b>
                      {p.n}/{b.total} · {pct(p.n, b.total)}
                    </b>
                  </div>
                ))}
              </section>
            ))}
          </div>
          <h2>Konceptintresse per grupp</h2>
          <p>Färre än 10 svar i en grupp ger särskilt osäkra andelar.</p>
          {Object.entries(stats.cross).map(([group, items]) => (
            <section key={group}>
              <h3>{group}</h3>
              {items.map((i) => (
                <div className="statline" key={i.label}>
                  <span>{i.label}</span>
                  <b>
                    {i.n}/{i.total} · {pct(i.n, i.total)}
                  </b>
                </div>
              ))}
            </section>
          ))}
          <h2>Exportera urvalet</h2>
          <label>
            <input
              type="checkbox"
              checked={comments}
              onChange={(e) => setComments(e.target.checked)}
            />{" "}
            Inkludera fritext efter integritetsgranskning
          </label>
          <a
            className="button secondary"
            href={
              "/api/admin/export?" + query + (comments ? "&comments=1" : "")
            }
          >
            Hämta CSV
          </a>
        </>
      )}
    </main>
  );
}
