import { NextRequest, NextResponse } from "next/server";
import { sessions, sessionQuestions } from "@/app/api/mockDb";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const sessionId = body.sessionId || body.session_id;

    if (!sessionId) {
      return NextResponse.json(
        { error: "Session ID is required." },
        { status: 400 }
      );
    }

    const session = sessions[sessionId];
    const questions = sessionQuestions[sessionId];

    if (!session || !questions) {
      return NextResponse.json(
        { error: "Active session not found." },
        { status: 404 }
      );
    }

    const currentIndex = session.currentQuestionIndex;
    if (currentIndex > questions.length) {
      return NextResponse.json({
        finished: true,
        message: "No more questions. The interview is complete.",
      });
    }

    const q = questions[currentIndex - 1];

    return NextResponse.json({
      questionId: q.id,
      question_id: q.id,
      text: q.text,
      type: q.type,
      index: currentIndex,
      total: questions.length,
    });
  } catch (error: any) {
    console.error("Fetch question error:", error);
    return NextResponse.json(
      { error: "Failed to retrieve interview question. " + error.message },
      { status: 500 }
    );
  }
}
