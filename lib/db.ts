import { Pool, type PoolClient } from "pg";
const cache = globalThis as typeof globalThis & { surveyPool?: Pool };
export function db() {
  if (!process.env.DATABASE_URL) throw Error("DATABASE_URL saknas");
  return (cache.surveyPool ??= new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 3,
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 5000,
    query_timeout: 8000,
    allowExitOnIdle: true,
  }).on("error", () => console.error("Databasanslutningen avbröts.")));
}
export async function transaction<T>(fn: (c: PoolClient) => Promise<T>) {
  const c = await db().connect();
  try {
    await c.query("BEGIN");
    const value = await fn(c);
    await c.query("COMMIT");
    return value;
  } catch (e) {
    await c.query("ROLLBACK");
    throw e;
  } finally {
    c.release();
  }
}
