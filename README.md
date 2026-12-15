# Boring Context · Vilken AI-typ är du?

En svensk, kontofri marknadsenkät med fyra adaptiva frågevägar, fyra AI-profiler och en intern analysvy. Insamlingsversionen är `2026-12-market-v1`. Next.js App Router, React, TypeScript, lokalt bundlad Geist, Tailwind CSS, PostgreSQL, Zod, Auth.js och Recharts.

## Utseende och integritetsbeslut

Enkäten använder referensbildens benvita, svarta och varmgrå färgskala. Startsidan har en egen illustrerad julmarknadsbiljett. På frågesidan ligger svaren i en smal kolumn med rundade svarskort. Den svarta loggan är en transparent vektoråtergivning från teamets bildreferens. Samma lokala logotypfil används på sidorna, biljetten, admininloggningen och QR-skylten.

Teamet har godkänt integritetsuppgifterna för v1 och hanteringen av minderåriga. Deltagare under 18 år kan besvara de ordinarie frågorna. Frivillig fritext kräver angiven vuxen åldersgrupp i både formuläret och servervalideringen. Den driftansvarige fyller i de faktiska kontakt- och behandlingsuppgifterna i produktionsmiljön enligt avsnittet om Vercel och Neon.

## Starta lokalt

Använd Node.js 24 och npm. Kör följande i projektroten som en vanlig användare.

```sh
npm ci
npm run db:local
```

Låt den terminalen vara öppen. Hjälpprogrammet startar en lokal PostgreSQL på loopback-port 55432 och skapar slumpmässiga utvecklingsuppgifter i `.local/test.env`. I en andra terminal, kör

```sh
node --env-file=.local/test.env scripts/migrate.mjs
node --env-file=.local/test.env --run dev -- -p 3000
```

Öppna startsidan på port 3000. Ctrl+C stoppar respektive process. Den lokala utvecklingsdatabasen finns kvar i `.local/pg`. För en egen **utvecklingsdatabas**, fyll i `.env.local` enligt `.env.example`, kör `npm run db:migrate` och `npm run dev`. Förhandsvisningar ska använda testdata. Produktionsdatabasen och produktionsnycklarna hör endast till Production.

## Delta och samla in

- `/` startar testet. `/?source=qr` märker mobilbesök via skylt. `/?mode=kiosk&source=kiosk` ger monterns surfplatteläge. En delning innehåller profilnamn och startsidans adress med `source=share`.
- Ett serverbekräftat startanrop skapar sessionen. Enbart slutförda, validerade svar lagras i svarstabellen. I fliken hålls ordinarie val och sessionshemlighet i sessionStorage. Frivillig vuxenfritext hålls i minne. Efter serverns kvittens återstår profil-ID. Återförsök med samma session använder det lagrade resultatet.
- Kiosken varnar efter 105 sekunders inaktivitet och går tillbaka till startsidan efter 120 sekunder. På resultatet finns **Nästa deltagare** och en automatisk återställning efter 30 sekunder. Kör surfplattan i en egen flik i guidad åtkomst. Återvänd till kioskens startsida när en deltagare lämnar.
- Frågetexter, koder och presentationsordning finns i `lib/bank.json`. Synlighet, bortstädning av dolda svar och profilregler finns i `lib/survey.ts`. Vid ändrad fråga, ordning, mätperiod eller experimentvariant, skapa en ny version med eget schema och en ny migration. Bevara tidigare kodlistor för äldre data. Lägg till schema-, analys- och vägtester innan insamlingen växlar version.

## Databas och drift

`db/migrations/001_survey.sql` innehåller tabeller, kontroller, index och den delade trafikbegränsningen. Migrationsverktyget använder en transaktion, ett databaslås och kontrollsummor för redan körda filer. Kör från projektroten mot rätt databas. Skriv en ny migration för senare schemaändringar.

Servern sparar SHA-256 av en slumpmässig 32-bytehemlighet. Radlås på sessionen och unikhetskravet på `session_id` skyddar mot parallella inskickningar. Tider är servergenererade. Version, kanal och starttid definierar analyskohorten. Kommentarer, anropens innehåll, tokens och råsvar ska hållas utanför loggar, felrapportering och analysverktyg.

De publika skriv-API:erna har en strömmad gräns på 16 KiB, strikt JSON-validering och kontroll av webbläsarens origin. Databasen håller ett minuträkneverk per endpoint, gemensamt för alla serverinstanser. Standardtaket är 240 startförsök och 480 inskickningsförsök per minut för hela enkäten. Det fungerar utan IP-lagring även på gemensamt Wi-Fi. HTTP 429 innehåller Retry-After. Anpassa vid dokumenterat behov och provkör på monterns nätverk.

### Behörighet och export

Konfigurera en separat GitHub OAuth-app per stabil miljöadress. Sätt callback till `https://<värd>/api/auth/callback/github`, vars origin även används i `NEXTAUTH_URL`. För lokal OAuth används `http://127.0.0.1:3000/api/auth/callback/github`. Ange klient-id, klienthemlighet och `AUTH_SECRET` (minst 32 slumpmässiga tecken) i servermiljön. Ange teamets godkända **numeriska GitHub-konto-ID:n** kommaseparerade i `ADMIN_GITHUB_IDS`. Uppdatera miljön och starta om vid behörighetsändring.

Öppna `/admin`, logga in och välj datum (Stockholmstid), version, källa och ålder. **Uppdatera** tillämpar filtren. **Hämta CSV** använder samma tillämpade urval. Exporten innehåller slutförda svar med UTC-tider, stabila koder och flervalslistor separerade med `|`. Fritext kräver ett aktivt tillval efter integritetsgranskning. Logga ut via dashboarden. Förvara exporter åtkomstskyddat och ta med dem i raderingsrutinen.

Instrumentpanelen redovisar täljare och nämnare. Åldersfilter döljer måttet för slutförandegrad. Medianen inkluderar alla pauser och pauser över tio minuter flaggas. Små grupper har stor osäkerhet. Q9 mäter hypotetiskt konceptintresse. Dokumentera deltagarkanal och bekvämlighetsurval vid rapportering.

### Gallring och återställning

Ställ in godkänd `RETENTION_DAYS`. Den dokumenterade rådataperioden för v1 är 90 dagar, räknat från sessionsstart. `npm run db:purge` visar antalet berörda sessioner. `npm run db:purge -- --apply` raderar dem och svaren via FK-cascade, även ofullständiga sessioner omfattas. Kör mot vald miljö från ett säkert driftjobb, med frekvens och tidsmarginal enligt beslutad policy. Larma vid fel, verifiera både resultat och ålder på äldsta kvarvarande rad. Dokumentera separat gallring av exporter, loggar och backuper. Vid behov, bevara enbart godkända, icke identifierande aggregat före gallring.

Ta en återställningspunkt i Neon före migration. Provåterställ till en **separat gren**, kontrollera migrationsjournal och radantal och starta föregående appversion mot grenen i en skyddad miljö. Använd Vercels föregående fungerande deployment vid en kompatibel kodrollback. Vid databasändring efter påbörjad insamling, säkra nya svar och planera framåtriktad korrigering eller kontrollerad återställning innan databaskopplingen byts.

## Verifiering

Kör med den lokala PostgreSQL-processen igång. Vitest-integration och Playwright skapar varsin separat, slumpnamngiven databas i det lokala klustret, migrerar den och tar bort den efter körningen. Playwright provar det öppna frågeflödet på port 3107 och en stängd Vercel-konfiguration utan databas på port 3108. Chromium används från `CHROMIUM_PATH`, systemets `/usr/bin/chromium` eller Playwright-installationen (`npx playwright install chromium`).

```sh
npm run format:check
npm run lint
npm run typecheck
npm test
npm run test:integration
npm run build
npm run test:e2e
```

Tester täcker bl.a. alla frågevägar, exklusiva alternativ, normalisering, profilprioritet, åldersvillkor, parallella skrivningar, tappad kvittens efter commit, tom databas, databasvillkor, felaktig token/version, gallring, trafikbudget, urval, export, tangentbord, offline, refresh, delning och kiosk. Adminproven använder signerade testsessioner med tillåtna och nekade konto-ID:n. GitHubs riktiga OAuth-dialog provas med teamets egna testkonton i preview.

## Förbered Vercel och Neon

**Första deployen.** Bygg senaste `main` med Vercels Next.js-inställningar. När `LAUNCH_APPROVED` är tom eller `no` kan startsidan publiceras med tomma produktionsinställningar. Den visar ”Enkäten är stängd för svar.” Både nya sessioner och inskickningar stoppas innan databasen anropas. Admininloggningen blir tillgänglig när dess databas-, URL- och OAuth-inställningar är giltiga.

**Öppna insamlingen.** Lägg in värdena i Vercel under **Settings → Environment Variables → Production**. Vercel använder ändringarna vid nästa deployment. När `LAUNCH_APPROVED=yes` kontrollerar bygget de obligatoriska värdena och anger namnen på dem som behöver rättas. En verifierad produktlänk är frivillig.

1. Välj godkänd kommersiell Vercel-plan och en separat Neon-databas i godkänd EU-region. Skapa isolerade produktions- och testdatabaser eller grenar med egna roller och lösenord. Kontrollera kostnader, personuppgiftsbiträdesavtal, underbiträden, loggning, backupperiod och att driften följer det godkända minderårigflödet.
2. Importera detta repo som separat Next.js-projekt i Vercel. Använd Node 24, projektroten, `npm ci`, byggkommandot i `vercel.json` och `main` som produktionsgren. Använd en stabil, åtkomstskyddad previewadress för test och OAuth. Placera funktionerna nära Neon. Anslut domänen när ägandet verifierats.
3. Lägg in värdena från `.env.example` per miljö. Använd Neons PostgreSQL-URL med TLS (`sslmode=verify-full` rekommenderas) och poolad endpoint för appen. Kör migrationerna i ett behörigt jobb mot rätt databas med en migreringsroll. Ge appens databasroll åtkomst till nödvändiga SELECT-, INSERT- och UPDATE-operationer, inklusive radlås, och håll gallringsbehörighet hos driftjobbet. Publicera aldrig databasadress eller OAuth-hemligheter i NEXT_PUBLIC-variabler.
4. Ange enkätens verifierade HTTPS-adress i både `NEXT_PUBLIC_SITE_URL` och `NEXTAUTH_URL` före bygget. Fyll i `NEXT_PUBLIC_PRODUCT_URL` om ni vill länka till en verifierad produktsida från resultatet. Ange de godkända integritetsuppgifterna i `PRIVACY_CONTROLLER`, `PRIVACY_CONTACT`, `PRIVACY_LEGAL_BASIS` och `RETENTION_DAYS`. Läs hela `/privacy` i preview. Sätt `LAUNCH_APPROVED=yes` när driften, gallringen och skarp insamling är godkända för lansering. Publicera en ny deployment.
5. Kör testerna, prova riktiga OAuth-inloggningar med ett tillåtet och ett otillåtet konto, prova utloggning och direktåtkomst till båda admin-API:erna. Kontrollera gallring och export i testmiljön. Genomför pilot med 5–10 personer, inklusive sällananvändare, icke-användare, flerverktygsanvändare och olika åldersgrupper. Notera median (mål högst 90 s) och slutförandegrad (mål minst 85 %). Prova VoiceOver eller TalkBack, tangentbord och monterplattan. Upprepa mobil prestanda- och tillgänglighetsmätning på preview över representativ anslutning.
6. Efter lanseringsbeslut, publicera produktionsbygget. Verifiera HTTPS, rätt domän och OAuth-callback på mobilnät och Wi-Fi. Skapa ett eget, tydligt avgränsat testsvar, notera dess **sessions-ID** separat och kontrollera att precis en rad sparats. Radera endast denna identifierade testsession med parameteriserad `DELETE FROM survey_sessions WHERE id = $1` i godkänd driftmiljö och verifiera att svarsraden också försvunnit.
7. Med verifierad produktionsadress och godkännande i miljön, kör `npm run market:sign`. Kommandot hämtar startsidan och genererar en utskrivbar skylt i `.local/marknadsskylt.html`. Provskanna den med två olika mobiler och kontrollera `source=qr`. Visa tidsuppgift först efter pilot. Bjud in till enkäten före produktdemonstrationen. Utdelning av godis ska vara oberoende av deltagande.

## Resultat från den lokala acceptanskontrollen

Körmiljön var Node 24.22.3, Next.js 16.5.1, Chromium 156 och en lokal PostgreSQL-instans. Formatering, ESLint, TypeScript och produktionsbygge kontrollerades. Vitest omfattar 20 enhetstester och tre integrationstester med flera databas- och API-kontroller. Playwright omfattar 14 webbläsartester. Produktionsberoendena gav noll rapporterade sårbarheter vid `npm audit --omit=dev`.

- Parallelldubletter och återförsök efter tappad serverkvittens gav en svarspost. Ändringar av frågeväg, otillåten fritext, tomma fördelningar, små urval, export, gallring och åtkomst för tillåtna respektive nekade testsessioner kontrollerades.
- Ett lokalt bygge med `VERCEL_ENV=production` och samtliga 13 appinställningar borttagna passerade. Stängd startsida, integritetssida, kiosk och nekade API-anrop provades via HTTP. Databastestet verifierade att stängningen hindrar både nya sessioner och inskickning från en redan påbörjad session.
- Layout och tangentbordsstyrning provades vid 320, 390, 768 och 1280 px. axe-kontrollerna av startsidan, frågesidan och integritetssidan passerade. Startsidan granskades visuellt i mobil- och desktopstorlek och kontrollerades för horisontell scroll även vid 1920 px.
- Lighthouse 13.8 mätte det lokala produktionsbyggets startsida i mobilläge med simulerad nätverksfördröjning på 150 ms och fyrfaldig CPU-inbromsning. En körning gav **100/100 i tillgänglighet**, **99/100 i prestanda** och **0,8 s LCP**. Upprepa mätningen på driftsatt adress.
- QR-skylten provrenderades med testadress. Den rymdes på en stående A4-sida och båda loggorna laddades från den fristående utskriftsfilen.
- Test med fysisk skärmläsare, pilot med deltagare, uppföljning av marknadens insamlingsmål, verkligt OAuth-utbyte, Vercel/Neon-drift och provskanning av tryckt skylt återstår. Följ lanseringsstegen ovan och dokumentera utfallet innan skarp insamling.
