import { Snowflake } from "lucide-react";
export function Brand() {
  return (
    <span className="brand">
      <span aria-hidden="true" className="brandmark">
        b.
      </span>
      Boring Context
    </span>
  );
}
export function Frame({
  children,
  kiosk = false,
}: {
  children: React.ReactNode;
  kiosk?: boolean;
}) {
  return (
    <div className={"shell " + (kiosk ? "kiosk" : "")}>
      <header>
        <Brand />
        <span className="event">
          <Snowflake size={15} aria-hidden />
          Julmarknad 2026
        </span>
      </header>
      {children}
      <footer>
        <span>Boring Context · 2026</span>
        {!kiosk && <a href="/privacy">Integritet</a>}
      </footer>
    </div>
  );
}
