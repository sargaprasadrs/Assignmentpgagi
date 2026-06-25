import { NextRequest, NextResponse } from "next/server";
import { sessions, sessionQuestions, sessionAnswers } from "@/app/api/mockDb";
import { InterviewAnswer } from "@/types";
import { evaluateAnswerLLM, isLLMAvailable } from "@/lib/llm";
import { logger } from "@/lib/logger";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const sessionId = body.sessionId || body.session_id;
    const questionId = body.questionId || body.question_id;
    const answerText = body.answer || body.answerText;
    const responseTimeSeconds = body.responseTimeSeconds || body.response_time_seconds || 30;

    if (!sessionId || !questionId) {
      return NextResponse.json(
        { error: "Session ID and Question ID are required." },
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

    const question = questions.find((q) => q.id === questionId);
    if (!question) {
      return NextResponse.json(
        { error: "Question not found in this session." },
        { status: 404 }
      );
    }

    let score: number;
    let feedback: string;

    const llmResult = await evaluateAnswerLLM({
      question: question.text,
      answer: answerText || "",
      role: session.role,
      interviewType: session.interviewType,
      difficulty: session.difficulty,
    });

    if (llmResult) {
      score = llmResult.score;
      feedback = llmResult.feedback;
      logger.info("LLM evaluation used", { sessionId, questionId, score });
    } else {
      const wordCount = answerText ? answerText.trim().split(/\s+/).length : 0;

      if (!answerText || wordCount < 5) {
        score = 30;
        feedback = "The response is too short or missing. In a professional interview, you should aim to provide structured answers with concrete examples. Try using the STAR method (Situation, Task, Action, Result) to fully address the prompt.";
      } else if (wordCount < 15) {
        score = 55;
        feedback = "Your answer is quite brief and only covers the basics. To stand out, expand on your hands-on experience, name-drop relevant technologies, and explain the 'why' behind your technical decisions.";
      } else {
        score = Math.floor(Math.random() * 21) + 75;

        const strengths = [
          "Clearly demonstrates conceptual understanding of the core topic.",
          "Good practical articulation of the technical constraints.",
          "Includes relevant terminology, showing familiarity with industry standards.",
        ];

        const recommendations = [
          "Consider discussing a specific production outage or challenging bug where you applied this principle.",
          "Add details about how you would measure success (e.g., performance metrics, user satisfaction).",
        ];

        feedback = `Excellent answer! You correctly highlighted the primary concepts. ${strengths[Math.floor(Math.random() * strengths.length)]} To make this response even stronger in a real interview, ${recommendations[Math.floor(Math.random() * recommendations.length)]}`;
      }

      if (!isLLMAvailable()) {
        logger.info("Mock evaluation used (LLM not configured)", { sessionId, questionId, score });
      } else {
        logger.warn("Fallback to mock evaluation (LLM failed)", { sessionId, questionId, score });
      }
    }

    // Save answer
    const savedAnswer: InterviewAnswer = {
      questionId,
      questionText: question.text,
      answerText: answerText || "No answer provided.",
      feedback,
      score,
      responseTimeSeconds,
    };

    if (!sessionAnswers[sessionId]) {
      sessionAnswers[sessionId] = [];
    }
    
    // Check if we already answered this question to avoid duplicates
    const existingIndex = sessionAnswers[sessionId].findIndex((a) => a.questionId === questionId);
    if (existingIndex >= 0) {
      sessionAnswers[sessionId][existingIndex] = savedAnswer;
    } else {
      sessionAnswers[sessionId].push(savedAnswer);
    }

    // Increment current question index
    const completedIndex = session.currentQuestionIndex;
    let nextQuestionId: string | null = null;
    let isFinished = false;

    if (completedIndex >= session.totalQuestions) {
      isFinished = true;
    } else {
      session.currentQuestionIndex = completedIndex + 1;
      const nextQuestion = questions[completedIndex]; // 0-indexed matches current index after increment
      nextQuestionId = nextQuestion ? nextQuestion.id : null;
    }

    return NextResponse.json({
      nextQuestionId,
      next_question_id: nextQuestionId,
      feedback,
      score,
      isFinished,
      is_finished: isFinished,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    logger.error("Submit answer error", { error: message });
    return NextResponse.json(
      { error: "Failed to submit answer. " + message },
      { status: 500 }
    );
  }
}
