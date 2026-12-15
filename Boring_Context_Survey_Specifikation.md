# Boring Context | Vilken AI-typ är du?

**Utvecklingsspecifikation för Codex**  
Julmarknad 2026 · Version 1.0 · Svenska

## 01 / Uppdrag och leveransomfång

Du är ansvarig fullstackutvecklare och UI/UX-designer. Bygg en komplett, responsiv, produktionsredo webbapplikation för Boring Contexts marknadsundersökning på julmarknaden. Besökaren ska uppleva ett lekfullt AI-test snarare än ett traditionellt formulär. Svaren ska sparas i en separat databas och kunna analyseras av teamet.

**Produktlöfte:** ”Vilken AI-typ är du? Upptäck hur du använder AI och hjälp oss förstå människors AI-vanor.”

| Leverans | Krav |
|---|---|
| Publik upplevelse | Startsida, adaptiv enkät, personligt resultat, delningsfunktion och integritetsinformation. |
| Datainsamling | Servervalidering, beständig lagring, unika sessioner, säkra återförsök och korrekta mätvärden. |
| Admin | Skyddad dashboard med filtrering, frågestatistik, CSV-export och datakvalitetskontroller. |
| Julmarknad | QR-kod till publicerad adress, kioskläge för surfplatta och tydliga instruktioner för montern. |
| Leverans till utvecklare | Källkod, migrationer, tester, README, miljövariabelexempel och deployment-instruktioner. |

**Prioriteringar:** 1) datainsamling och säkerhet, 2) enkel och tillgänglig användarupplevelse, 3) stabil deployment, 4) visuell finish. Det får inte krävas ett konto för att delta. Inga AI-API:er behövs; all logik ska vara deterministisk.

**Mål, inte garantier:** cirka 60–90 sekunders median för ordinarie flöde, minst 85 % slutförandegrad bland påbörjade enkäter och minst 50 slutförda svar på marknaden. 100 svar är ett bra mål; 200+ är ambitiöst. Validera svarstiden med pilottest innan tidslöftet trycks.

**Arbetsordning för Codex:** inspektera befintliga filer, AGENTS.md, package manager och Git-status. Om detta är ett nytt projekt, initiera det enligt avsnitt 08. Bevara befintlig kod om ett repository redan finns. Ändra inte Boring Contexts huvudsajt eller produktionsdatabas. Implementera, verifiera och dokumentera hela lösningen; påstå aldrig att en funktion eller deployment är verifierad utan ett faktiskt test. Åtgärda möjliga blockerare själv och dokumentera resterande manuella steg. Skapa inga betalda resurser eller publicera skarpa personuppgiftsflöden utan erforderligt klartecken.

## 02 / Forskningsmål och mätprinciper

Undersökningen ska ge underlag för Boring Contexts produktvalidering, inte bara allmän statistik om AI. Den dokumenterade riktningen från mötet 6 december 2026 fokuserar på individuella AI-assistenter. Ett relevant tidigare internt testområde är upprepad information mellan AI-verktyg (Jira VP-61).

| Frågeställning | Datapunkter |
|---|---|
| Vilka använder AI, och hur? | Användningsfrekvens, ålder, verktyg och användningsområden. |
| Hur upplevs AI? | Tillit, främsta nackdel/risk och syn på framtiden. |
| Finns ett kontextproblem? | Faktiskt upprepningsbeteende senaste 30 dagarna och friktion vid verktygsbyte. |
| Finns ett potentiellt segment? | Intresse för neutral konceptbeskrivning, korsat med användningsfrekvens och problemförekomst. |
| Varför används AI inte? | Främsta hinder för personer som aldrig använder AI. |

**Metodkrav:** fråga om beteenden före produktkonceptet. Visa inte produktfördelar, andra deltagares svar, statistik, rekommendationer eller säljbudskap innan svaren sparats. Frågorna och skalorna får inte signalera att något svar är bättre. Även ”aldrig”, ”vet inte” och negativa uppfattningar är legitima svar. Åldersfrågan placeras sist. Fritext är frivillig.

Använd ordningsföljden i avsnitt 03–06. Standardordningen för svarsalternativ är fast i v1; ändra inte alternativ eller mätperiod under pågående insamling utan att höja `survey_version`. Om ni testar två varianter ska de märkas separat, aldrig blandas som om de vore samma enkät.

**Urval:** detta är ett bekvämlighetsurval bland marknadsbesökare och eventuellt personer som får delningslänken. Rapportera antal, nämnare, urval och datainsamlingskanal. Dra inte slutsatser om hela Sveriges befolkning eller betalningsvilja. Fråga 9 mäter hypotetiskt konceptintresse, inte köpavsikt eller bevisad efterfrågan.

**Källor till produktinriktningen:**
- Confluence, Möte 2026-12-06: https://boringcontext.atlassian.net/wiki/spaces/Samlingspl/pages/238878722
- Jira, VP-61, Intern test: https://boringcontext.atlassian.net/browse/VP-61

## 03 / Frågebank: användning och verktyg

Samtliga ordinarie frågor kräver ett giltigt svar för att fortsätta, om de är synliga. Enkelsvar använder radioknappar; flersvar använder kryssrutor. Koderna nedan är stabila datavärden. Svenska etiketter visas för deltagaren, aldrig interna koder. `other` ger inte ett extra obligatoriskt textfält.

### Q1 · usage_frequency

**Hur ofta använder du AI-verktyg, till exempel ChatGPT, Claude, Gemini eller Copilot?**

Typ: enkelsvar. Visas för alla. Val av `never` aktiverar icke-användarflödet.

| Kod | Etikett |
|---|---|
| daily | Varje dag |
| weekly | Minst en gång i veckan, men inte varje dag |
| monthly | Några gånger i månaden |
| rarely | Mer sällan |
| never | Aldrig |

### Q2 · ai_tools

**Vilka AI-verktyg har du använt de senaste 30 dagarna?**

Typ: flersvar, minst ett val. Visas om Q1 inte är `never`. Verktygskort får ha officiella eller lokalt lagrade varumärkesikoner; textetiketten ska alltid finnas. Använd inga externa bildanrop för att visa dem.

| Kod | Etikett |
|---|---|
| chatgpt / claude / gemini | ChatGPT / Claude / Gemini |
| copilot / grok / perplexity | Microsoft Copilot / Grok / Perplexity |
| other | Annat AI-verktyg |
| none / unknown | Inget / Vet inte |

`none` och `unknown` är exklusiva. Om ett exklusivt val görs, avmarkera övriga; om ett verktyg väljs, avmarkera det exklusiva valet. Varje kod sparas som ett eget array-element; snedstreck i tabellen är endast typografisk gruppering.

### Q3 · use_cases

**Vad brukar du använda AI till?** Typ: flersvar. Visas om Q1 inte är `never`.

`studies` = Skola och studier; `work` = Arbete; `search` = Söka information; `writing` = Skriva texter och mejl; `coding` = Programmering; `media` = Bilder, musik och video; `ideas` = Idéer och problemlösning; `planning` = Planering av vardagen; `entertainment` = Underhållning; `companionship` = Samtal och sällskap; `other` = Annat.

Instruktion: ”Du kan välja flera alternativ.” Använd ikoner som förtydligar, men låt etiketter bära betydelsen. Minst ett val.

## 04 / Frågebank: tillit, problem och kontext

### Q4 · trust_level

**Hur mycket litar du generellt på information du får från AI?**

Enkelsvar, visas om Q1 inte är `never`. Visuell femgradig skala med tydliga textetiketter: `1` = Inte alls; `2` = Ganska lite; `3` = Varken mycket eller lite; `4` = Ganska mycket; `5` = Helt och hållet. Extra val: `unknown` = Vet inte. Visa inga röda/gröna värderande färger; samtliga alternativ ska ha samma visuella vikt. På smal mobil får skalan bli en vertikal lista. Spara skalvärdena som strängkoder (`"1"`–`"5"`, `unknown`).

### Q5 · primary_concern

**Vad tycker du är den största nackdelen eller risken med AI idag?**

Enkelsvar. Visas för alla. `incorrect` = Felaktiga eller missvisande svar; `privacy` = Bristande integritet och datasäkerhet; `jobs` = Påverkan på arbetstillfällen; `dependency` = Att människor blir för beroende av AI; `fraud` = Bedrägerier och manipulation; `difficulty` = Att AI är svårt att använda; `environment` = Miljöpåverkan; `other` = Annat; `none` = Jag ser inga större problem; `unknown` = Vet inte.

### Q6 · repetition_frequency

**Hur många gånger under de senaste 30 dagarna har du behövt förklara något för en AI som du redan har berättat för samma AI tidigare?**

Enkelsvar. Visas bara om Q2 innehåller minst ett faktiskt AI-verktyg (inklusive `other`). Mätperioden ska visas tydligt. Intervallen är ömsesidigt uteslutande.

| Kod | Etikett |
|---|---|
| zero | Aldrig |
| once | En gång |
| two_three | 2–3 gånger |
| four_nineteen | 4–19 gånger |
| twenty_plus | 20 gånger eller fler |
| unknown | Minns inte |

### Q7 · cross_tool_friction

**När du byter AI-verktyg för samma uppgift, hur ofta behöver du skriva in eller kopiera samma bakgrundsinformation igen?**

Enkelsvar. Visas om minst två olika verktyg valts i Q2. Visa gärna en neutral ikon med två AI-verktyg och en dubbelriktad pil. `never` = Aldrig; `rarely` = Sällan; `sometimes` = Ibland; `often` = Ofta; `always` = Alltid eller nästan alltid; `not_switching` = Jag byter inte verktyg för samma uppgift; `unknown` = Vet inte.

Räkna `other` som högst ett separat valt verktyg. `not_switching` är ett legitimt svar, inte noll friktion bland personer som faktiskt växlar verktyg.

## 05 / Frågebank: framtid, koncept och ålder

### Q8 · future_outlook

**Hur tror du att AI kommer att påverka ditt liv under de kommande fem åren?**

Enkelsvar. Visas för alla. `very_positive` = Mycket positivt; `positive` = Ganska positivt; `neutral` = Varken positivt eller negativt; `negative` = Ganska negativt; `very_negative` = Mycket negativt; `unknown` = Vet inte. Använd neutrala linjeikoner; inget svar ska firas eller värderas.

### Q9 · concept_interest

**Hur användbar skulle en tjänst som låter olika AI-verktyg använda samma sparade bakgrundsinformation vara för dig?**

Enkelsvar. Visas för alla. `very_useful` = Mycket användbar; `somewhat_useful` = Ganska användbar; `not_very_useful` = Inte särskilt användbar; `not_useful` = Inte alls användbar; `unknown` = Vet inte. En enkel, neutral SVG får illustrera tre AI-verktyg kopplade till en ruta ”Delad information”. Den ska illustrera konceptet, inte påstå att specifika integrationer finns. Ingen produktpitch ännu.

### Q10 · age_group

**Vilken åldersgrupp tillhör du?** Enkelsvar. Visas för alla, sist bland ordinarie frågor.

| Kod | Etikett |
|---|---|
| under_16 / age_16_17 | Under 16 år / 16–17 år |
| age_18_19 / age_20_29 | 18–19 år / 20–29 år |
| age_30_49 / age_50_plus | 30–49 år / 50 år eller äldre |
| prefer_not | Vill inte svara |

### QN · non_usage_reason (alternativ fråga)

**Vad är den främsta anledningen till att du inte använder AI?** Enkelsvar; visas direkt efter Q1 endast om svaret är `never`. `no_need` = Jag har inget behov; `dont_know_how` = Jag vet inte hur man gör; `distrust` = Jag litar inte på AI; `privacy` = Jag oroar mig för min integritet; `prefer_alternatives` = Jag föredrar andra sätt att arbeta; `other` = Annat; `unknown` = Vet inte.

### Frivilliga kommentarer (C1 och C2)

Efter Q10 får endast personer som angett en åldersgrupp från 18 år välja ”Utveckla mina svar (frivilligt)”. C1 (`concern_comment`): ”Vill du berätta mer om den största nackdelen eller risken med AI?” C2 (`future_comment`): ”Hur tror du att AI kommer att förändra ditt liv?” Max 300 tecken vardera. Visa teckenräknare och ”Skriv inte namn, kontaktuppgifter eller annan personlig information.” Båda får lämnas tomma. Visa alltid en lika tydlig knapp ”Hoppa över och skicka in”. Dölj fälten för minderåriga och `prefer_not`.

## 06 / Villkorslogik, sessionsflöde och AI-profiler

Implementera en gemensam, ren funktion `getQuestionPath(answers)` som returnerar synliga fråge-ID:n i korrekt ordning. Frontend och server ska använda samma regler. Rensa svar som inte längre tillhör den synliga vägen när deltagaren ändrar tidigare svar. Servern ska avvisa dolda eller ogiltiga värden (eller normalisera till NULL endast för faktiskt frånvarande fält). Skicka aldrig in ofullständiga ordinarie svar.

| Förutsättning | Ordinarie väg |
|---|---|
| Q1 = never | Q1 → QN → Q5 → Q8 → Q9 → Q10 (6) |
| Q1 ≠ never, Q2 = none/unknown | Q1 → Q2 → Q3 → Q4 → Q5 → Q8 → Q9 → Q10 (8) |
| Q1 ≠ never, Q2 = 1 verktyg | Q1 → Q2 → Q3 → Q4 → Q5 → Q6 → Q8 → Q9 → Q10 (9) |
| Q1 ≠ never, Q2 ≥ 2 verktyg | Q1 → Q2 → Q3 → Q4 → Q5 → Q6 → Q7 → Q8 → Q9 → Q10 (10) |

Visa progress som ”Fråga X av Y” och en progressbar beräknad från aktuell väg. Innan vägen är känd, använd maximal möjlig längd för den aktuella grenen; uppdatera när svaren avgör längden. Frivilliga kommentarer räknas inte in. Tillbakaknappen ska bevara giltiga svar; ”Avsluta” ska bekräfta att utkastet raderas.

**AI-profil:** beräkna efter lyckad serverlagring med prioriteringsordningen nedan. `toolCount` är antalet distinkta Q2-koder exklusive `none` och `unknown`. Använd inte ålder, tillit eller attityd för att ranka människor.

| ID | Regel, i prioritetsordning | Resultattext |
|---|---|---|
| observer | Q1 = never | AI-observatören – Du använder inte AI idag. |
| mixer | Q1 = daily/weekly och toolCount ≥ 2 | AI-mixaren – Du kombinerar flera AI-verktyg i din vardag. |
| everyday | Q1 = daily/weekly | AI-vardagsanvändaren – AI är ett återkommande inslag i din vardag. |
| explorer | Övriga (monthly/rarely) | AI-utforskaren – Du använder AI ibland och utforskar vad tekniken kan hjälpa dig med. |

Profilerna är lekfulla kategorier baserade på svar, inte vetenskapliga personlighetstyper. Alla får ett lika genomarbetat resultatkort. Ingen nivå, rangordning eller poängjakt. Resultatet visar profil, kort beskrivning, tack och CTA till Boring Contexts verifierade hemsida. Delningsknapp delar endast profilnamnet och enkätens publika URL – aldrig svar, sessions-ID, ålder eller token. Använd Web Share API om tillgängligt; annars kopiera länk och profiltext.

## 07 / Designsystem och gränssnitt

**Visuell riktning:** modern, minimalistisk, Vercel/Linear/GitHub-inspirerad. Svartgrå bas, tydlig typografi och få färger. Ingen generisk AI-gradient, neon, överdriven glasdesign eller illustrationer som kräver bildgenerering. Använd Boring Contexts befintliga logotyp och verifierade varumärkesfiler om de finns; annars en ren textlogotyp.

| Design-token | Värde |
|---|---|
| Bakgrund / kort / kant | #0A0A0A / #171717 / #333333 |
| Primär / sekundär text | #FAFAFA / #A3A3A3 |
| Accent | #8DD4AB, endast diskret för avslut/status; aldrig för att värdera svar |
| Typografi | Geist eller Inter, lokalt bundlad; systemfont som fallback |
| Layout | Max 520 px för frågeflödet; 16–24 px sidmarginal; 12 px hörnradie |
| Interaktion | 44 px minsta klickyta (gärna 56 px i kiosk), tydlig fokusmarkering, 150–250 ms övergångar |

**Startsida (`/`):** logotyp överst, liten etikett ”Julmarknad 2026”, rubrik ”Vilken AI-typ är du?”, undertext ”Upptäck din AI-profil och hjälp oss förstå hur människor använder AI idag.” Primär knapp ”Starta testet”. Visa tidsestimat efter pilot, ”Inget konto krävs” samt en tydlig länk till integritetsinformation. Håll sidan fri från produktpitch. Snöpartiklar är frivilliga, diskreta, dekorativa och avstängda vid reducerad rörelse.

**Frågesida (`/survey`):** logotyp, tillbaka, stegindikator, fråga, kort instruktion, svarskort och primär ”Fortsätt”-knapp. Enkelsvar ska markeras med radio, flersvar med checkbox. Val får inte automatiskt skicka in eller gå vidare; deltagaren bekräftar med knappen. Om ett svar saknas, ge tydlig hjälp och flytta fokus till frågan. Vid sista ordinarie fråga: ”Skicka in” eller valfri kommentarväg. Placera primärknappen synligt utan att täcka svar på små skärmar.

**Resultatsida (`/result`):** bekräftelse på sparat svar, profilnamn, enkel egen SVG-symbol (teleskop, kompass, blixt eller nätverk), kort beskrivning, delning och produktlänk. Visa diskret konfetti högst en gång om reducerad rörelse inte är valt. En eventuell deltagarräknare ska avse verkligt bekräftade, slutförda svar i aktuell version; visa den först efter inskickning och dölj vid fel eller färre än 10 svar. Ingen fejkad statistik.

**Tillgänglighet:** semantiska formulärelement, fieldset/legend, korrekt aria-label där nödvändigt, tangentbordsstyrning, skärmläsarstöd, tydlig focus-visible, tillräcklig kontrast och begriplig feltext. Respektera `prefers-reduced-motion`. Testa 320 px bred mobil, 390 px, surfplatta och desktop. Ingen horisontell scroll. Validera utan att förlita dig på färg.

## 08 / Teknisk arkitektur och repository

Använd en separat Next.js-applikation med App Router, React, TypeScript (strict), Tailwind CSS, shadcn/ui vid behov, Lucide React, Zod och Neon PostgreSQL. Recharts för adminstatistik; CSS-animationer i första hand, Motion endast vid verkligt behov. Vitest och Playwright för tester. Använd stabila, kompatibla paketversioner; välj befintlig package manager och låsfil. Inga kostnadsbelagda AI-API:er eller onödiga externa tjänster.

| Katalog / fil | Ansvar |
|---|---|
| app/page.tsx | Publik startsida, CTA och integritetslänk. |
| app/survey/page.tsx | Enkätmotor, session och frågeflöde. |
| app/result/page.tsx | Resultat som endast visas efter bekräftad lagring. |
| app/privacy/page.tsx | Integritetsinformation. |
| app/admin/page.tsx | Skyddad dashboard. |
| app/api/sessions/route.ts | Starta/återuppta session. |
| app/api/submissions/route.ts | Validera och spara exakt en gång. |
| app/api/admin/stats/route.ts | Skyddade aggregat och filter. |
| app/api/admin/export/route.ts | Skyddad CSV-export. |
| app/api/auth/[...nextauth]/route.ts | Auth.js (om inte befintlig godkänd autentisering återanvänds). |
| components/survey/ | SurveyEngine, QuestionCard, SingleChoice, MultipleChoice, RatingScale, ProgressBar, ResultCard. |
| components/dashboard/ | KPI-kort, grafer, tabeller, filter och tomlägen. |
| lib/ | questions.ts, branching.ts, profiles.ts, validation.ts, analytics.ts, auth.ts, db.ts. |
| db/migrations/ | Versionshanterade SQL-migrationer. |
| public/ | Lokala logotyper, ikoner och marknadsmaterial. |
| tests/ | Unit-, integration- och E2E-tester. |
| README.md / .env.example | Lokal uppsättning, miljövariabler, drift, export och radering. |

**Ansvarsfördelning:** webbläsaren hanterar presentation, val och tillfälligt utkast. Servern verifierar session, frågeversion, svar och villkor, beräknar profil och sparar i PostgreSQL. Admin hämtar aggregat från servern; rådata och hemligheter skickas aldrig till publika klienter. Alla API:er som hanterar data ska ha dynamiskt beteende och `Cache-Control: no-store` där relevant. Använd separata produktions- och testdatabaser. SQL ska parameteriseras.

**Definition av färdig kod:** kör formatering, lint, typecheck, unit-, integrations- och E2E-tester samt produktionsbuild. Dokumentera kommandon och resultat; inga hemligheter eller verkliga svar i Git.

## 09 / Datamodell och databasmigrationer

Skapa två tabeller med SQL-migrationer. Använd `timestamptz` (UTC); presentera datum i Europe/Stockholm. `survey_version` sätts till `2026-12-market-v1`. Lägg inte till några direkta identifierare i svaren.

### survey_sessions

| Kolumn | Typ / krav |
|---|---|
| id | UUID, primärnyckel; skapas kryptografiskt slumpmässigt per deltagare. |
| token_hash | Text, SHA-256 av en slumpmässig 256-bitars sessionshemlighet; aldrig exporteras. |
| started_at | timestamptz, servergenererad. |
| survey_version | Text, NOT NULL. |
| source | Text: qr, kiosk, direct eller share. |
| mode | Text: normal eller kiosk. |

### survey_responses

| Kolumn | Typ / krav |
|---|---|
| id | UUID, primärnyckel. |
| session_id | UUID, NOT NULL, UNIQUE, FK till survey_sessions(id). |
| created_at / survey_version | timestamptz / text, NOT NULL. |
| usage_frequency / age_group | Text, NOT NULL. |
| ai_tools / use_cases | Text[], nullable vid dold fråga. |
| trust_level / primary_concern | Text, trust_level nullable; primary_concern NOT NULL. |
| repetition_frequency / cross_tool_friction | Text, nullable vid dold fråga. |
| future_outlook / concept_interest | Text, NOT NULL. |
| non_usage_reason | Text, nullable vid dold fråga. |
| concern_comment / future_comment | Text, nullable, max 300 tecken vardera. |
| ai_profile | Text, NOT NULL, serverberäknad. |
| completion_time_seconds | Integer, NOT NULL, ≥ 0, serverberäknad från started_at. |

Spara `NULL` för dolda frågor; `unknown` eller `prefer_not` är giltiga explicita svar, inte NULL. Tom frivillig fritext blir NULL. Arrayer dedupliceras och sorteras efter frågebankens kodordning före sparning. Använd `CHECK`-villkor för enumvärden, maxlängd, källor och rimliga datatyper samt index för version/datum och sessioner. Cross-field-validering i servern är obligatorisk. En session räknas som slutförd endast om den har en svarspost; spara inga ofullständiga frågesvar i serverdatabasen. Kör migrationerna i rätt miljö och dokumentera hur de återställs. Lägg inte in exempeldata i produktion.

## 10 / API, sessionshantering och robusthet

### API-kontrakt

| Endpoint | Kontrakt |
|---|---|
| POST /api/sessions | Tar `sessionId`, `resumeToken`, `surveyVersion`, `source`, `mode`. Skapar session idempotent. Returnerar session-ID och serverns starttid. |
| POST /api/submissions | Tar session-ID, token, version och en strikt validerad `answers`-struktur. Returnerar `profileId`, `alreadySubmitted` och eventuell verklig totalsiffra. |
| GET /api/admin/stats | Kräver admin. Tar tillåtna filter för datum, version, källa, åldersgrupp. Returnerar aggregat, nämnare och totaler. |
| GET /api/admin/export | Kräver admin. Samma filter som dashboarden. Returnerar UTF-8 CSV; fritext endast vid uttryckligt val av admin. |

`answers` ska använda fältnamnen i frågebanken och databasen: enkelsvar som sträng, flersvar som array av strängar, frivilliga kommentarer som sträng eller null. Inga klientberäknade tidsstämplar, profiler eller räknare accepteras som sanning. Zod-schema ska vara strikt och versionsstyrt. API-fel: 400 ogiltig payload, 401/403 obehörig, 409 felaktig version eller sessionskonflikt, 429 begränsad trafik, 503 tillfällig otillgänglighet. Säkra, svenska användarmeddelanden utan stack trace eller rådata.

**Start:** skapa slumpmässigt UUID och 32-byte token i webbläsaren med Web Crypto när Starta testet klickas. Behåll dessa i sessionens utkast; skicka token i HTTPS-body, aldrig URL. Servern lagrar endast tokenhash. Samma ID + token + version ska återge befintlig session utan ny rad; fel token ska nekas. Frågeflödet startar först efter bekräftad session. Vid initialt nätverksfel visas nytt försök.

**Inskickning:** kontrollera token, version, fullständighet och rätt frågeväg; härled profil och svarstid på servern. Använd atomär insertion med UNIQUE på session_id. Vid återförsök efter lyckad lagring returneras det redan sparade resultatet, aldrig en andra rad eller tyst överskrivning. Lås knappen medan begäran pågår. Resultatsidan får visas först efter bekräftat lyckat svar. Om requesten avbryts: ”Vi kunde inte bekräfta att ditt svar sparades. Försök igen.”

**Tillfälligt avbrott:** efter start får formuläret fortsätta lokalt. Behåll utkast i sessionStorage (inte localStorage), utan att spara frivillig fritext där; fritext hålls i minne. Återställ efter sidladdning inom aktiv session där möjligt. Visa ”Ingen anslutning – dina val finns kvar på den här enheten” och återförsök. Vid lyckad lagring rensas token och råa svar. Behåll högst profil-ID i sessionStorage för resultatvyn. Ingen offline-lagring av råsvar på servern. Rensa utkast vid avslut, kioskåterställning eller inaktivitet enligt avsnitt 12.

## 11 / Säkerhet, integritet och administrationsrättigheter

**Dataminimering:** samla inte namn, e-post, telefonnummer, födelsedatum, exakta platser, annonserings-ID, AI-konversationer eller andra identifierare. Använd inga tredjepartsanalysverktyg, cookies för spårning eller externa fonter. Använd endast nödvändiga sessionsmekanismer. Lägg aldrig tokens, svarspayload eller fritext i applikationsloggar. Verifiera Vercels och databasleverantörens faktiska loggning, behandling och avtal innan lansering. Påstå inte att svaren är fullständigt anonyma utan verifiering.

**Integritetssida:** färdigställ med korrekt juridisk avsändare/personuppgiftsansvarig, kontaktväg, syfte, vilka uppgifter som behandlas, frivillighet, mottagare/leverantörer, lagringstid, rättigheter och eventuell rättslig grund där GDPR är tillämplig. Använd svensk, åldersanpassad text. Verifiera särskilt hantering av minderåriga innan publik insamling; fritext visas inte för minderåriga eller ospecificerad ålder. Om detta inte kan godkännas, använd ett vuxenbegränsat flöde efter uttryckligt beslut och ny enkätversion. Blockera skarp publicering om obligatoriska integritetsuppgifter saknas.

**Kort starttext:** ”Det är frivilligt att delta. Vi använder svaren för att förstå hur människor använder AI och förbättra Boring Context. Vi ber inte om namn eller e-post. Läs hur vi hanterar svaren.” Länka till /privacy.

**Lagring:** föreslagen rådataperiod 90 dagar, efter godkännande av teamet. Radera även ofullständiga sessioner senast efter denna tid; radera svar före sessioner eller använd FK med kontrollerad cascade. Behåll endast sammanställd, icke identifierande statistik. Implementera ett dokumenterat raderingskommando och en rutin för schemalagd eller manuell körning; testa i separat miljö. Kontrollera även backuper och exporter.

**Admin:** återanvänd en godkänd befintlig autentisering eller Auth.js med GitHub OAuth. Tillåt endast uttryckligen godkända, stabila GitHub-konto-ID:n (allowlist via serverhemlighet), neka övriga. Skydda varje adminroute och varje API-request på servern; inte bara genom att dölja länken. Säkra cookies, CSRF-/origin-kontroll, HTTPS, logout och inga publika rådata. Testa direktåtkomst utan session. Använd inga hårdkodade lösenord.

**Övrigt:** strikt storleksgräns för request (t.ex. 16 KiB), schema- och längdvalidering, parameteriserad SQL, säkra headers, escapad text, redigeringsfri insamling, persistent eller plattformsbaserad rate limiting mot massinskick och missbruk. Kontrollera att begränsningen tillåter flera legitima deltagare via samma marknads-Wi-Fi. En unik session förhindrar dubbelsparning, inte att en person medvetet svarar flera gånger; undvik integritetskränkande fingeravtryck. Testa missbruksskydd före lansering.

## 12 / Dashboard, QR och kioskläge

### Intern analysdashboard

Visa endast faktisk data. Tom databas ska ge nollor eller ”Inga svar ännu”, aldrig demodata. Uppdatera genom manuell knapp och gärna polling var 30:e sekund medan adminvyn är aktiv. Filtrera på datumintervall, survey_version, källa och ålder. Vid åldersfilter visas inte slutförandegrad för startade sessioner (ålder saknas på ofullständiga sessioner). Visa alltid N och nämnare för varje fråga.

| Mätvärde | Definition |
|---|---|
| Påbörjade / slutförda | Antal sessioner / sessioner med en svarspost, i samma versions-/käll-/starttidskohort. |
| Slutförandegrad | Slutförda / påbörjade × 100; markera pågående kohorter. |
| Dagliga användare | Q1 = daily / giltiga Q1-svar. |
| Verktygsanvändning | Andel per Q2-kod bland de som besvarat Q2; flersvar kan summera över 100 %. Redovisa none/unknown separat. |
| Flera verktyg | toolCount ≥ 2 / Q2-svar med minst ett känt valt verktyg. |
| Upprepningsproblem | Q6 four_nineteen eller twenty_plus / Q6-svar med känt antal. Visa också hela fördelningen. |
| Friktion vid byte | Q7 often/always / Q7-svar exklusive not_switching och unknown. Redovisa exkluderingarna. |
| Konceptintresse | Q9 very_useful/somewhat_useful / samtliga giltiga Q9-svar; visa unknown separat. |
| Median svarstid | Median av serverberäknad tid för slutförda sessioner; flagga långa pauser, dölj inte dem utan dokumenterad regel. |

Bygg stapeldiagram för frekvens, verktyg, syfte, tillit, risk, framtid, Q6, Q7 och Q9. Visa åldersfördelning och AI-profiler. Korsfiltrera konceptintresse mot upprepning och verktygsbyte. Visa antal svar i små grupper och varning om osäkerhet; exportera råsvar endast för godkända admins. Skydda CSV mot formelinjektion, citera avgränsare/radbrytningar korrekt och exkludera tokens. Fritext får väljas till separat efter integritetsgranskning.

### Julmarknadslägen

`/?source=qr` för besökarnas mobiler; `/?mode=kiosk&source=kiosk` för gemensam surfplatta. Delningslänk använder `source=share`; okänd källa blir `direct`. Kioskläget använder större klickytor, tydlig ”Nästa deltagare”-knapp, 30 sekunders återställning efter resultat och 120 sekunders inaktivitet med en 15-sekunders varning före rensning. Vid pågående inskickning ska timeout inte bryta requesten. Rensa all tidigare deltagardata, historik i enkätflödet och sessionsutkast innan ny deltagare startar. Återställ inte en tidigare deltagares svar via webbläsarens tillbaka-knapp.

Skylt: ”Vilken AI-typ är du? Skanna & testa – inget konto krävs.” Lägg till verifierad tidsuppgift och riktig QR-kod först när produktions-URL fungerar. Testa QR-koden med två olika mobiler. Monterns personal bör be om deltagande före produktdemonstrationen. Inget krav på deltagande för att få eventuellt julgodis.

## 13 / Testplan och acceptanskriterier

Codex ska implementera automatiserade tester för logik och centrala användarflöden samt genomföra manuell visuell och funktionell QA. Använd separata testdata och en disponibel testdatabas. Dokumentera testresultat, inte bara att testfiler skapats.

| Testområde | Minsta testfall |
|---|---|
| Frågevägar | Alla fyra vägar i avsnitt 06, exklusiva Q2-val, `other`, ändrat Q1/Q2 bakåt, dolda svar rensas, progress uppdateras. |
| Ålder och kommentarer | Vuxen får frivilliga fält; minderårig och prefer_not nekas även via manipulerad API-payload; maxlängd, tomt svar. |
| Profiler | Alla fyra profiler, minst två verktyg och veckovis användning, inga verktyg, deterministisk prioritet. |
| Validering | Saknade, dubbla, okända eller dolda svar; fel version; fel token; för stor payload. |
| Databas | FK, unikt session_id, två parallella POST, nätverksfel efter commit, återförsök, korrekt NULL och array. |
| Admin | Oinloggad/icke tillåten användare nekas; rätt filter; nämnare, små urval, tom databas, CSV-formelinjektion och tokenexkludering. |
| Användarupplevelse | Mobil, tablet, desktop, tangentbord, skärmläsare, reducerad rörelse, offline, refresh, delning utan svar. |
| Kiosk | Nästa deltagare, inaktivitet, varning, rensning, historik och ingen föregående deltagares data. |
| Deployment | Produktion/testmiljö separerade, migrationer, secrets på server, korrekt domän, HTTPS, QR, ett faktiskt sparat testsvar och radering. |

| Acceptanskriterium | Godkänt när |
|---|---|
| Stabilitet | Alla kritiska tester och produktionsbuild passerar; inga kända blockerande buggar. |
| Prestanda | Målsättning LCP < 2,5 s i representativ mobiltestmiljö; mätförhållanden dokumenterade. |
| Tillgänglighet | Målsättning Lighthouse Accessibility ≥ 95, plus manuella tangentbords- och kontrasttester. |
| Tillförlitlighet | 0 dubbla svar vid idempotenta återförsök; 0 dolda svar lagrade; 0 exponerade hemligheter. |
| Användbarhet | Inga obligatoriska fritextfält; minst 5–10 pilottestare; median mål ≤ 90 s och slutförandegrad mål ≥ 85 %. |

**Go/no-go:** funktionella och säkerhetskritiska fel blockerar skarp lansering. Mätvärden som inte når målet dokumenteras med åtgärdsplan; testa om efter förbättringar. Pilottestet ska omfatta minst en sällananvändare, en icke-användare, en flerverktygsanvändare och personer i olika åldersgrupper. Använd testmiljö eller rensa testdata före skarp insamling.

## 14 / Implementationsordning och Vercel-deployment

| Fas | Leverans |
|---|---|
| 1. Grund | Initiera projekt, fastställ designsystem och miljöer. Konfigurera lint/typecheck och låsfil. |
| 2. Enkätmotor | Frågebank, branching, validering, navigation, progress och profiler. Unit-testa direkt. |
| 3. Publikt UI | Start, frågekort, kommentarer, resultat, mobil/kiosk och tillgänglighet. |
| 4. Backend | Neon, migrationer, sessions- och submit-API, idempotens och felhantering. |
| 5. Admin | Auth, aggregering, filtrering, grafer, CSV och raderingsrutin. |
| 6. QA | Kör tester, granska mobilgränssnitt, pilot och integritet. Fixa blockerare. |
| 7. Deployment | Förbered Vercel, dokumentera manuella steg, verifiera miljö och QR. |

**GitHub/Vercel:** föreslaget repo `boring-context-survey`, production branch `main`, preview-builds från övriga grenar. Föreslagen domän `survey.boringcontext.com` om teamet äger domänen och den kan konfigureras; annars verifierad Vercel-produktionsadress. Använd en separat databas i lämplig EU-region och separat testdatabas för preview/development. Kontrollera aktuella kommersiella villkor och prisplaner innan resurser aktiveras; Vercel Hobby ska inte antas tillåta detta kommersiella användningsfall.

**Miljövariabler:** dokumentera exakta namn i `.env.example` utan hemliga värden. Minst `DATABASE_URL`, `AUTH_SECRET`, `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET`, `ADMIN_GITHUB_IDS`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_PRODUCT_URL` om den är verifierad. Anpassa auth-namnen till den faktiska valda implementationen; endast avsedda publika URL:er får ha `NEXT_PUBLIC_`-prefix. Validera env på servern. Använd aldrig produktionshemligheter i test eller preview.

**Manuella steg:** skapa/anslut databas och Vercel-projekt på godkänd plan, skapa OAuth-app med korrekta callback-URL:er, konfigurera miljövariabler per miljö, köra migrationer, ansluta domän, fylla i integritetskontakt och få godkännande. Publicera endast med uttrycklig behörighet; annars lämna exakt guide. Efter deployment: testa live i mobilnät och Wi-Fi, kontrollera sparat testsvar och skyddad admin, radera testdata, generera riktig QR och testskanna.

**README och överlämning:** beskriv hur enkäten startas lokalt, hur frågor ändras/versioneras, testkommandon, databas/migrationer, admin, export/radering, kiosk-URL, hur deployment och rollback görs. Rapportera vilka filer som skapats, tester som faktiskt körts, verifierade funktioner, kända brister och steg som kräver användaren. Radera aldrig befintliga produktionsdata utan uttryckligt godkännande.

**Slutmål:** en komplett, snabb, tillgänglig och tillförlitlig applikation där besökare får ett roligt resultat och Boring Context får användbar, korrekt och privat marknadsdata.
