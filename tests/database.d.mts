export function scratchDatabase(): Promise<{
  env: NodeJS.ProcessEnv & { DATABASE_URL: string };
  close(): Promise<void>;
}>;
