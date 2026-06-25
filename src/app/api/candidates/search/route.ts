import { NextRequest, NextResponse } from "next/server";
import { resumes } from "@/app/api/mockDb";
import { searchCandidates, getMatchExplanation } from "@/lib/matching";
import { logger } from "@/lib/logger";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("q") || "";
    const topK = Math.min(Math.max(parseInt(searchParams.get("topK") || "10", 10), 1), 50);

    if (!query.trim()) {
      const allResumes = Object.values(resumes);
      return NextResponse.json({
        results: allResumes.map((r) => ({
          resume: r,
          similarityScore: 0,
          skillOverlap: 0,
          combinedScore: 0,
          explanations: [],
        })),
        total: allResumes.length,
        query: "",
      });
    }

    const results = await searchCandidates(query, Object.values(resumes), undefined, topK);

    const enriched = results.map((r) => ({
      ...r,
      explanations: getMatchExplanation(r, query),
    }));

    logger.info("Candidate search executed", {
      query,
      resultCount: enriched.length,
    });

    return NextResponse.json({
      results: enriched,
      total: enriched.length,
      query,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    logger.error("Search error", { error: message });
    return NextResponse.json(
      { error: "Failed to search candidates. " + message },
      { status: 500 }
    );
  }
}
