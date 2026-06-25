import { NextRequest, NextResponse } from "next/server";
import { sessions, sessionQuestions, getQuestionsForSession, resumes } from "@/app/api/mockDb";
import { Session } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    
    // Support both camelCase and snake_case for flexibility
    const resumeId = body.resumeId || body.resume_id;
    const role = body.role || "Frontend Engineer";
    const interviewType = body.interviewType || body.interview_type || "Technical";
    const difficulty = body.difficulty || "Mid";

    const resume = resumes[resumeId];

    const activeQuestions = getQuestionsForSession(role, interviewType, difficulty);
    const sessionId = "sess_" + Math.random().toString(36).substring(2, 9);

    const session: Session = {
      sessionId,
      resumeId: resumeId || undefined,
      role,
      interviewType,
      difficulty,
      currentQuestionIndex: 1,
      totalQuestions: activeQuestions.length,
    };

    // Store in our in-memory database
    sessions[sessionId] = session;
    sessionQuestions[sessionId] = activeQuestions;

    return NextResponse.json({
      sessionId,
      status: "started",
      total_questions: activeQuestions.length,
      totalQuestions: activeQuestions.length,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Session start error:", error);
    return NextResponse.json(
      { error: "Failed to start interview session. " + message },
      { status: 500 }
    );
  }
}
