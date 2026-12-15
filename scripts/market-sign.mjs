import QRCode from "qrcode";
import { mkdir, readFile, writeFile } from "node:fs/promises";

const url = new URL(process.env.NEXT_PUBLIC_SITE_URL);
if (
  url.protocol !== "https:" ||
  url.username ||
  url.password ||
  process.env.LAUNCH_APPROVED !== "yes"
)
  throw Error("Ange godkänd publik HTTPS-adress och lanseringsbeslut.");

const target = new URL("/?source=qr", url.origin);
const res = await fetch(target, {
  redirect: "error",
  signal: AbortSignal.timeout(10000),
});
if (!res.ok || !(await res.text()).includes("Starta testet"))
  throw Error("Enkätens startsida kunde inte verifieras.");

const code = await QRCode.toDataURL(target.href, {
  width: 800,
  margin: 4,
  errorCorrectionLevel: "M",
});
const logo = await readFile(
  new URL("../public/brand/boring-context.svg", import.meta.url),
  "base64",
);
const html = `<!doctype html>
<html lang="sv">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Vilken AI-typ är du? · Boring Context</title>
  <style>
    @page { size: A4 portrait; margin: 15mm; }
    * { box-sizing: border-box; }
    body { font: 20px/1.45 Arial, sans-serif; color: #181817; background: #f5f5f3; margin: 0 auto; max-width: 760px; padding: 5%; }
    header, footer { display: flex; align-items: center; justify-content: space-between; gap: 20px; font-size: .75em; }
    header { border-bottom: 1px solid #c9c9c1; padding-bottom: 20px; }
    .brand { display: block; width: 35%; max-width: 185px; height: auto; }
    main { padding: .8cm 0; text-align: center; }
    h1 { margin: .4em auto .25em; max-width: 13ch; font-weight: 650; font-size: clamp(42px,8vw,76px); line-height: 1; letter-spacing: -.06em; }
    p { margin: .8em 0; }
    .qr { display: block; margin: 1.5em auto; width: min(90%,12cm); height: auto; }
    footer { border-top: 2px dashed #b6b6ad; padding-top: 16px; }
    footer .brand { max-width: 108px; }
    @media print { body { background: white; max-width: none; padding: 0; } }
  </style>
</head>
<body>
  <header><img class="brand" alt="Boring Context" src="data:image/svg+xml;base64,${logo}"><span>Julmarknad 2026</span></header>
  <main><h1>Vilken AI-typ är du?</h1>
    <p>Skanna &amp; testa – inget konto krävs.</p>
    <img class="qr" alt="QR-kod till enkäten" src="${code}">
  </main>
  <footer><img class="brand" alt="Boring Context" src="data:image/svg+xml;base64,${logo}"><span>${target.hostname}</span></footer>
</body></html>`;
await mkdir(".local", { recursive: true });
await writeFile(".local/marknadsskylt.html", html);
console.log(".local/marknadsskylt.html");
