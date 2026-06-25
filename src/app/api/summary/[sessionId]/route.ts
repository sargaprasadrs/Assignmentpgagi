import { NextRequest, NextResponse } from "next/server";
import { sessions, sessionAnswers, resumes } from "@/app/api/mockDb";
import { SessionSummary } from "@/types";
import { generateSummaryLLM } from "@/lib/llm";
import { logger } from "@/lib/logger";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const { sessionId } = await params;

    if (!sessionId) {
      return NextResponse.json(
        { error: "Session ID is required." },
        { status: 400 }
      );
    }

    const session = sessions[sessionId];
    if (!session) {
      return NextResponse.json(
        { error: "Session not found." },
        { status: 404 }
      );
    }

    const answers = sessionAnswers[sessionId] || [];

    const totalScore = answers.reduce((sum, item) => sum + item.score, 0);
    const overallScore = answers.length > 0 ? Math.round(totalScore / answers.length) : 0;

    const candidateName = session.resumeId
      ? resumes[session.resumeId]?.name || "Candidate"
      : "Candidate";

    let strengths: string[] = [];
    let weaknesses: string[] = [];
    let recommendations: string[] = [];

    const llmSummary = await generateSummaryLLM({
      role: session.role,
      difficulty: session.difficulty,
      answers,
      overallScore,
    });

    if (llmSummary) {
      strengths = llmSummary.strengths;
      weaknesses = llmSummary.weaknesses;
      recommendations = llmSummary.recommendations;
      logger.info("LLM summary generated", { sessionId, overallScore });
    } else {
      if (overallScore >= 85) {
        strengths = [
          "Exceptional technical depth and professional articulation.",
          "Demonstrated clear understanding of scalability and system trade-offs.",
          "Excellent structure in communication (follows chronological logic / STAR method)."
        ];
        weaknesses = [
          "Could occasionally dive even deeper into specific execution metrics.",
          "Slightly rushed responses on highly technical aspects."
        ];
        recommendations = [
          "Focus on presenting leadership and mentorship qualities during live rounds.",
          "Prepare advanced scenarios regarding high availability, caching, or performance monitoring.",
          "Continue practicing system design sketches to clearly visual-map your architectures."
        ];
      } else if (overallScore >= 70) {
        strengths = [
          "Solid foundations in core concepts and development paradigms.",
          "Capable of explaining choices and basic trade-offs reasonably well.",
          "Communicates with clarity and professional confidence."
        ];
        weaknesses = [
          "Lacks specific technical examples or direct metrics to back up claims.",
          "Struggles slightly with architectural edge cases and recovery patterns."
        ];
        recommendations = [
          "Use the STAR method actively (Situation, Task, Action, Result) to format your answers.",
          "Deepen your understanding of standard database indexes, caching, and state management lifecycle details.",
          "Review common design patterns and practice mock verbal interviews."
        ];
      } else {
        strengths = [
          "Strong willingness to engage and tackle complex questions.",
          "Basic theoretical understanding of web technologies and engineering workflows."
        ];
        weaknesses = [
          "Responses are too short or lack critical analytical depth.",
          "Familiarity with industry-standard patterns and performance parameters needs improvement."
        ];
        recommendations = [
          "Participate in mock technical interviews and build full-stack practice projects.",
          "Read articles on system design, database schemas, and micro-frontend/component-based architecture.",
          "Practice typing or speaking out loud your engineering reasoning step-by-step."
        ];
      }
    }

    const summary: SessionSummary = {
      sessionId,
      candidateName,
      role: session.role,
      difficulty: session.difficulty,
      overallScore,
      answers,
      strengths,
      weaknesses,
      recommendations,
      completedAt: new Date().toISOString(),
    };

    return NextResponse.json(summary);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    logger.error("Fetch summary error", { error: message });
    return NextResponse.json(
      { error: "Failed to retrieve interview summary. " + message },
      { status: 500 }
    );
  }
}
