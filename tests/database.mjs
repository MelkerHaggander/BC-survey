import { readFile } from "node:fs/promises";
import { parseEnv } from "node:util";
import { randomUUID } from "node:crypto";
import { execFileSync } from "node:child_process";
import pg from "pg";
// Dedicated local-only test cluster. Never inherit a deployment URL.
export async function scratchDatabase() {
  const local = parseEnv(await readFile(".local/test.env", "utf8"));
  const url = new URL(local.DATABASE_URL);
  if (
    url.hostname !== "127.0.0.1" ||
    url.port !== "55432" ||
    url.pathname !== "/postgres"
  )
    throw Error("Starta npm run db:local först.");
  const name = "bc_test_" + randomUUID().replaceAll("-", "");
  const admin = new pg.Client({ connectionString: url.href });
  await admin.connect();
  await admin.query("CREATE DATABASE " + name);
  url.pathname = "/" + name;
  const env = { ...process.env, ...local, DATABASE_URL: url.href };
  execFileSync(process.execPath, ["scripts/migrate.mjs"], { env });
  return {
    env,
    async close() {
      await admin.query("DROP DATABASE " + name + " WITH (FORCE)");
      await admin.end();
    },
  };
}
