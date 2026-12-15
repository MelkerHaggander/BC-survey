import { spawn } from "node:child_process";
import { scratchDatabase } from "../database.mjs";
const db = await scratchDatabase();
const child = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "3107"],
  {
    stdio: "inherit",
    env: {
      ...db.env,
      NEXTAUTH_URL: "http://127.0.0.1:3107",
      NEXT_PUBLIC_SITE_URL: "",
      ADMIN_GITHUB_IDS: "101",
      AUTH_GITHUB_ID: "local-test",
      AUTH_GITHUB_SECRET: "local-test",
    },
  },
);
for (const sig of ["SIGINT", "SIGTERM"])
  process.on(sig, () => child.kill("SIGTERM"));
child.once("exit", async (code) => {
  await db.close();
  process.exit(code ?? 0);
});
