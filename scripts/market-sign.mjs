import QRCode from "qrcode";
import { mkdir, writeFile } from "node:fs/promises";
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
await mkdir(".local", { recursive: true });
await writeFile(
  ".local/marknadsskylt.html",
  '<!doctype html><html lang="sv"><meta charset="utf-8"><title>Julmarknad 2026</title><style>body{font:24px system-ui;text-align:center;padding:8vh 2vw}h1{font-size:2.5em}img{width:min(85vw,13cm)}</style><header>Boring Context · Julmarknad 2026</header><h1>Vilken AI-typ är du?</h1><p>Skanna &amp; testa – inget konto krävs.</p><img alt="QR till enkäten" src="' +
    code +
    '"><p>' +
    target.hostname +
    "</p></html>",
);
console.log(".local/marknadsskylt.html");
