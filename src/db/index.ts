import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";
import { getEnv } from "@/lib/env";
import { logger } from "@/lib/logger";

const globalForDb = globalThis as typeof globalThis & {
  __talentforgePool?: Pool;
};

let pool: Pool;
let db: ReturnType<typeof drizzle<typeof schema>>;

function initDb() {
  const env = getEnv();

  pool =
    globalForDb.__talentforgePool ??
    new Pool({
      connectionString: env.DATABASE_URL,
    });

  pool.on("error", (err) => {
    logger.error("Unexpected pool error", { error: err.message });
  });

  if (process.env.NODE_ENV !== "production") {
    globalForDb.__talentforgePool = pool;
  }

  db = drizzle(pool, { schema });

  logger.info("Database pool initialized");
  return { pool, db };
}

const instance = initDb();
export { pool, db };
