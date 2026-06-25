import { NextRequest, NextResponse } from "next/server";
import { addJob, listJobs } from "@/app/api/mockDb";
import { parseJobDescription } from "@/lib/jd-parser";
import { logger } from "@/lib/logger";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { description, title: overrideTitle, company: overrideCompany } = body;

    if (!description || typeof description !== "string" || !description.trim()) {
      return NextResponse.json({ error: "Job description is required" }, { status: 400 });
    }

    const parsed = parseJobDescription(description);

    const job = addJob({
      id: "",
      title: overrideTitle || parsed.title,
      company: overrideCompany || parsed.company,
      skills: parsed.skills,
      experienceLevel: parsed.experienceLevel,
      education: parsed.education,
      responsibilities: parsed.responsibilities,
      description: description.trim(),
      createdAt: new Date().toISOString(),
    });

    logger.info("Job created", { id: job.id, title: job.title });
    return NextResponse.json(job, { status: 201 });
  } catch (err) {
    logger.error("Failed to create job", {
      error: err instanceof Error ? err.message : String(err),
    });
    return NextResponse.json({ error: "Failed to create job" }, { status: 500 });
  }
}

export async function GET() {
  const allJobs = listJobs();
  return NextResponse.json({ jobs: allJobs, total: allJobs.length });
}
