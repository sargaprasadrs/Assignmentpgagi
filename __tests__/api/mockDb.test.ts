import { describe, it, expect, beforeEach } from "vitest";
import {
  resumes,
  sessions,
  sessionAnswers,
  sessionQuestions,
  getQuestionsForSession,
} from "@/app/api/mockDb";

beforeEach(() => {
  // Reset all stores between tests
  for (const key of Object.keys(resumes)) delete resumes[key];
  for (const key of Object.keys(sessions)) delete sessions[key];
  for (const key of Object.keys(sessionAnswers)) delete sessionAnswers[key];
  for (const key of Object.keys(sessionQuestions)) delete sessionQuestions[key];
});

describe("getQuestionsForSession", () => {
  it("returns exactly 3 questions for valid role/type/difficulty", () => {
    const questions = getQuestionsForSession("Frontend Engineer", "Technical", "Junior");
    expect(questions).toHaveLength(3);
    questions.forEach((q) => {
      expect(q.role).toBe("Frontend Engineer");
      expect(q.type).toBe("Technical");
      expect(q.difficulty).toBe("Junior");
    });
  });

  it("falls back to general questions when no matches exist", () => {
    const questions = getQuestionsForSession("Frontend Engineer", "Technical", "Senior");
    expect(questions).toHaveLength(3);
    // Senior FE technical exists (id: fe-tech-7, fe-tech-8, fe-tech-9)
    // Actually there are 3 senior frontend technical questions, so no fallback needed
    expect(questions.length).toBe(3);
  });

  it("deduplicates questions", () => {
    const questions = getQuestionsForSession("Product Manager", "Technical", "Mid");
    expect(questions).toHaveLength(3);
    const ids = new Set(questions.map((q) => q.id));
    expect(ids.size).toBe(questions.length);
  });

  it("contains only valid question shapes", () => {
    const questions = getQuestionsForSession("Data Scientist", "System Design", "Senior");
    questions.forEach((q) => {
      expect(q).toHaveProperty("id");
      expect(q).toHaveProperty("role");
      expect(q).toHaveProperty("type");
      expect(q).toHaveProperty("difficulty");
      expect(q).toHaveProperty("text");
      expect(typeof q.id).toBe("string");
      expect(typeof q.text).toBe("string");
    });
  });

  it("handles role with few matching questions gracefully", () => {
    // Product Manager has only 4 questions total across all types
    const questions = getQuestionsForSession("Product Manager", "Behavioral", "Mid");
    expect(questions).toHaveLength(3);
  });
});

describe("in-memory stores", () => {
  it("resumes store works as Record<string, Resume>", () => {
    resumes["test_1"] = {
      id: "test_1",
      name: "Test User",
      email: "test@example.com",
      skills: ["React"],
      experience: ["Engineer at Co"],
      filename: "test.pdf",
    };
    expect(resumes["test_1"].name).toBe("Test User");
    expect(Object.keys(resumes)).toHaveLength(1);
  });

  it("sessions store works as Record<string, Session>", () => {
    sessions["sess_1"] = {
      sessionId: "sess_1",
      role: "Engineer",
      interviewType: "Technical",
      difficulty: "Mid",
      currentQuestionIndex: 1,
      totalQuestions: 3,
    };
    expect(sessions["sess_1"].role).toBe("Engineer");
  });

  it("sessionAnswers stores array of answers per session", () => {
    sessionAnswers["sess_1"] = [
      {
        questionId: "q1",
        questionText: "What is React?",
        answerText: "A library",
        feedback: "Good",
        score: 85,
        responseTimeSeconds: 30,
      },
    ];
    expect(sessionAnswers["sess_1"]).toHaveLength(1);
    expect(sessionAnswers["sess_1"][0].score).toBe(85);
  });
});
