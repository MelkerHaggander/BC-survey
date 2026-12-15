import { collectionStatus } from "./production.mjs";
import { ZodError } from "zod";
import { db } from "./db";
export class Fault extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export function json(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
      ...(status === 429 ? { "Retry-After": "60" } : {}),
    },
  });
}
export function failure(e: unknown) {
  if (e instanceof Fault) return json({ error: e.message }, e.status);
  if (e instanceof ZodError)
    return json(
      { error: "Kontrollera att alla synliga frågor har giltiga svar." },
      400,
    );
  return json(
    { error: "Tjänsten är tillfälligt otillgänglig. Försök igen." },
    503,
  );
}
export async function body(req: Request) {
  if (!collectionStatus().open)
    throw new Fault(503, "Enkäten är stängd för svar.");
  const origin = req.headers.get("origin");
  const local = new URL(req.url);
  const host = req.headers.get("host");
  if (host) local.host = host;
  const expected = new URL(process.env.NEXT_PUBLIC_SITE_URL || local).origin;
  if (origin && origin !== expected)
    throw new Fault(403, "Otillåtet ursprung.");
  if (req.headers.get("content-type")?.split(";")[0] !== "application/json")
    throw new Fault(400, "Skicka JSON.");
  const limit = 16384;
  const tooLarge = () => new Fault(400, "För stor begäran.");
  if (Number(req.headers.get("content-length")) > limit) throw tooLarge();
  const reader = req.body?.getReader();
  if (!reader) throw new Fault(400, "Innehåll saknas.");
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > limit) {
        await reader.cancel();
        throw tooLarge();
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new Fault(400, "Ogiltig JSON.");
  }
}
export async function throttle(endpoint: "start" | "submit") {
  const { rowCount } = await db().query(
    `INSERT INTO request_windows AS w VALUES($1,date_trunc('minute',now()),1)
 ON CONFLICT(endpoint) DO UPDATE SET bucket=EXCLUDED.bucket,hits=CASE WHEN w.bucket=EXCLUDED.bucket THEN w.hits+1 ELSE 1 END
 WHERE w.bucket<>EXCLUDED.bucket OR w.hits<$2 RETURNING hits`,
    [endpoint, endpoint === "start" ? 240 : 480],
  );
  if (!rowCount)
    throw new Fault(429, "För många försök. Vänta en minut och försök igen.");
}
