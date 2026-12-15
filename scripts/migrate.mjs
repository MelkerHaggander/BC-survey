import pg from "pg";
import { readFile, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
if (!process.env.DATABASE_URL) throw Error("DATABASE_URL saknas");
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  await client.query("BEGIN");
  await client.query("SELECT pg_advisory_xact_lock(621204)");
  await client.query(
    "CREATE TABLE IF NOT EXISTS schema_migrations (name text primary key, digest text not null)",
  );
  for (const name of (await readdir("db/migrations"))
    .filter((f) => f.endsWith(".sql"))
    .sort()) {
    const sql = await readFile("db/migrations/" + name, "utf8"),
      digest = createHash("sha256").update(sql).digest("hex");
    const { rows } = await client.query(
      "SELECT digest FROM schema_migrations WHERE name=$1",
      [name],
    );
    if (rows.length) {
      if (rows[0].digest !== digest)
        throw Error("En körd migration har ändrats");
      continue;
    }
    await client.query(sql);
    await client.query("INSERT INTO schema_migrations VALUES ($1,$2)", [
      name,
      digest,
    ]);
    console.log(name);
  }
  await client.query("COMMIT");
} finally {
  await client.end();
}
