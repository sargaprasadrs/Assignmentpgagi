import { NextRequest, NextResponse } from "next/server";
import { getJob, deleteJob } from "@/app/api/mockDb";
import { logger } from "@/lib/logger";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const job = getJob(id);

  if (!job) {
    return NextResponse.json({ error: "Job not found" }, { status: 404 });
  }

  return NextResponse.json(job);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  if (deleteJob(id)) {
    logger.info("Job deleted", { id });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Job not found" }, { status: 404 });
}
