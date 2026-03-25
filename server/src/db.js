import pg from "pg";

const { Pool } = pg;

export function createPoolFromEnv() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("Missing DATABASE_URL");
  }

  return new Pool({ connectionString: databaseUrl });
}
