import Link from "next/link";
import { Frame } from "@/components/Frame";
import { collectionStatus } from "@/lib/production.mjs";
export const dynamic = "force-dynamic";
export default async function Privacy({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const kiosk = (await searchParams).mode === "kiosk";
  const e = process.env;
  return (
    <Frame kiosk={kiosk}>
      <main className="reading">
        <Link href={kiosk ? "/?mode=kiosk&source=kiosk" : "/"}>
          ← Till startsidan
        </Link>
        <h1>Så hanterar vi svaren</h1>
        {!collectionStatus().open ? (
          <p className="status">Enkäten är stängd för svar.</p>
        ) : (
          e.LAUNCH_APPROVED !== "yes" && (
            <p className="status">Testmiljö. Använd endast testsvar.</p>
          )
        )}
        <h2>Varför frågar vi?</h2>
        <p>
          Det är frivilligt att delta. Boring Context undersöker AI-vanor för
          att förstå hur människor använder AI och utveckla sina tjänster. Du
          kan avsluta innan du skickar in.
        </p>
        <h2>Vad sparas?</h2>
        <p>
          Vi sparar dina val om AI och åldersgrupp, ett slumpmässigt
          sessionsnummer, start- och sluttid, enkätversion, deltagarkanal och
          profil. Du kan välja att inte ange ålder. Endast vuxna kan lämna
          frivilliga kommentarer. Skriv aldrig namn eller kontaktuppgifter i
          dem.
        </p>
        <p>
          Dina val hålls tillfälligt i webbläsarfliken. Fritext finns bara i
          minnet före inskickning. Vid avslut rensas utkastet. Efter inskickning
          finns endast profilen kvar i fliken.
        </p>
        <h2>Vem får se svaren?</h2>
        <p>
          Behöriga personer hos Boring Context analyserar svaren. Vercel driver
          webbappen och Neon lagrar uppgifterna i produktionsmiljön.
          Leverantörerna kan behandla tekniska uppgifter för driften. GitHub
          används vid administratörernas inloggning.
        </p>
        <h2>Hur länge?</h2>
        <p>
          Lagringstiden för rådata och ofullständiga sessioner är{" "}
          {e.RETENTION_DAYS || "90"} dagar från det att testet startas. Därefter
          kan sammanställd statistik behållas.
        </p>
        <h2>Dina rättigheter och kontakt</h2>
        <p>
          Personuppgiftsansvarig:{" "}
          {e.PRIVACY_CONTROLLER || "Fastställs före lansering"}. Rättslig grund:{" "}
          {e.PRIVACY_LEGAL_BASIS || "Fastställs före lansering"}.
        </p>
        <p>
          Du kan fråga om dina uppgifter eller begära tillgång, rättelse,
          begränsning eller radering. Eftersom vi inte ber om namn kan det vara
          svårt att hitta just ditt svar. Du kan också lämna klagomål till
          Integritetsskyddsmyndigheten.
        </p>
        <p>
          {e.PRIVACY_CONTACT ? (
            <a href={"mailto:" + e.PRIVACY_CONTACT}>{e.PRIVACY_CONTACT}</a>
          ) : (
            "Kontaktuppgift fylls i före lansering."
          )}
        </p>
      </main>
    </Frame>
  );
}
