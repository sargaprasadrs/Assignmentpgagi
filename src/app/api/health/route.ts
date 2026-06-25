import { NextResponse } from "next/server";
import { db } from "@/db";
import { sql } from "drizzle-orm";
import { logger } from "@/lib/logger";

export const dynamic = "force-dynamic";

export async function GET() {
  const checks: Record<string, unknown> = {
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    node: process.version,
    environment: process.env.NODE_ENV || "development",
  };

  try {
    await db.execute(sql`select 1`);
    checks.database = "connected";
  } catch (err) {
    checks.database = "disconnected";
    logger.error("Health check DB failure", {
      error: err instanceof Error ? err.message : String(err),
    });
  }

  const allOk = checks.database === "connected";

  return NextResponse.json(
    { ok: allOk, ...checks },
    { status: allOk ? 200 : 503 }
  );
}
