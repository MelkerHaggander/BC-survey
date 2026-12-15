import EmbeddedPostgres from "embedded-postgres";
import { mkdir, readFile, writeFile, access } from "node:fs/promises";
import { resolve } from "node:path";
import { randomBytes } from "node:crypto";
const dir = resolve(".local");
await mkdir(dir, { recursive: true, mode: 0o700 });
const secrets = resolve(dir, "test.env");
let password;
try {
  process.loadEnvFile(secrets);
  password = new URL(
    (await readFile(secrets, "utf8")).match(/^DATABASE_URL=(.+)$/m)[1],
  ).password;
} catch (e) {
  if (e.code !== "ENOENT") throw e;
  password = randomBytes(24).toString("hex");
  await writeFile(
    secrets,
    "DATABASE_URL=postgres://survey:" +
      password +
      "@127.0.0.1:55432/postgres\nAUTH_SECRET=" +
      randomBytes(32).toString("hex") +
      "\nNEXTAUTH_URL=http://127.0.0.1:3000\n",
    { mode: 0o600, flag: "wx" },
  );
}
const databaseDir = resolve(dir, "pg");
const pg = new EmbeddedPostgres({
  databaseDir,
  user: "survey",
  password,
  port: 55432,
  persistent: true,
  autoRehydrateSymlinks: true,
  authMethod: "scram-sha-256",
  postgresFlags: [
    "-h",
    "127.0.0.1",
    "-k",
    dir,
    "-c",
    "log_min_error_statement=panic",
    "-c",
    "log_parameter_max_length_on_error=0",
  ],
});
try {
  await access(resolve(databaseDir, "PG_VERSION"));
} catch {
  await pg.initialise();
}
await pg.start();
console.log("Lokal testdatabas på port 55432. Anslutning i .local/test.env.");
for (const sig of ["SIGINT", "SIGTERM"])
  process.once(sig, async () => {
    await pg.stop();
    process.exit(0);
  });
