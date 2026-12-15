import pg from "pg";
const days = Number(process.env.RETENTION_DAYS ?? 90);
if (
  !Number.isInteger(days) ||
  days < 1 ||
  days > 3650 ||
  !process.env.DATABASE_URL
)
  throw Error("Kontrollera DATABASE_URL och RETENTION_DAYS");
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  const apply = process.argv.includes("--apply");
  const sql = apply
    ? "DELETE FROM survey_sessions"
    : "SELECT count(*) AS count FROM survey_sessions";
  const result = await client.query(
    sql + " WHERE started_at <= now() - make_interval(days => $1)",
    [days],
  );
  console.log(
    apply
      ? "Raderade sessioner: " + result.rowCount
      : "Sessioner som omfattas: " + result.rows[0].count,
  );
} finally {
  await client.end();
}
