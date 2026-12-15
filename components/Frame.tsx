import Image from "next/image";
import { ArrowUpRight, Snowflake } from "lucide-react";

export function Brand({ secondary = false }: { secondary?: boolean }) {
  return (
    <Image
      className="brand"
      src="/brand/boring-context.svg"
      width={202}
      height={64}
      alt="Boring Context"
      loading={secondary ? "lazy" : "eager"}
      unoptimized
    />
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
    <div className={"shell" + (kiosk ? " kiosk" : "")}>
      <header className="masthead">
        <Brand />
        <span className="event">
          <Snowflake size={15} aria-hidden="true" />
          Julmarknad 2026
        </span>
      </header>
      {children}
      <footer className="site-footer">
        <Brand secondary />
        {!kiosk && (
          <a href="/privacy">
            Integritet <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        )}
      </footer>
    </div>
  );
}
