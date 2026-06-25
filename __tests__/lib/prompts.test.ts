import { describe, it, expect } from "vitest";
import { buildEvaluationMessages, buildSummaryMessages } from "@/lib/prompts";

describe("buildEvaluationMessages", () => {
  it("includes question and answer in user message", () => {
    const { system, user } = buildEvaluationMessages({
      question: "What is React?",
      answer: "A UI library.",
      role: "Frontend Engineer",
      interviewType: "Technical",
      difficulty: "Junior",
    });
    expect(user).toContain("What is React?");
    expect(user).toContain("A UI library.");
  });

  it("includes role and difficulty in system prompt", () => {
    const { system } = buildEvaluationMessages({
      question: "What is React?",
      answer: "A UI library.",
      role: "Frontend Engineer",
      interviewType: "System Design",
      difficulty: "Senior",
    });
    expect(system).toContain("Frontend Engineer");
    expect(system).toContain("System Design");
    expect(system).toContain("Senior");
  });

  it("requests JSON output format", () => {
    const { system } = buildEvaluationMessages({
      question: "Q",
      answer: "A",
      role: "Engineer",
      interviewType: "Technical",
      difficulty: "Mid",
    });
    expect(system).toContain('"score"');
    expect(system).toContain('"feedback"');
  });

  it("includes scoring rubric", () => {
    const { system } = buildEvaluationMessages({
      question: "Q",
      answer: "A",
      role: "Engineer",
      interviewType: "Technical",
      difficulty: "Mid",
    });
    expect(system).toContain("90-100");
    expect(system).toContain("75-89");
    expect(system).toContain("0-39");
  });
});

describe("buildSummaryMessages", () => {
  it("includes all answers in user message", () => {
    const { system, user } = buildSummaryMessages({
      role: "Frontend Engineer",
      difficulty: "Senior",
      overallScore: 85,
      answers: [
        {
          questionText: "What is React?",
          answerText: "A library",
          feedback: "Good",
          score: 85,
          responseTimeSeconds: 30,
        },
        {
          questionText: "What is Node?",
          answerText: "A runtime",
          feedback: "Great",
          score: 90,
          responseTimeSeconds: 45,
        },
      ],
    });
    expect(user).toContain("Frontend Engineer");
    expect(user).toContain("Senior");
    expect(user).toContain("85");
    expect(user).toContain("What is React?");
    expect(user).toContain("What is Node?");
    expect(user).toContain("A library");
    expect(user).toContain("A runtime");
  });

  it("requests strengths, weaknesses, and recommendations in JSON", () => {
    const { system } = buildSummaryMessages({
      role: "Engineer",
      difficulty: "Mid",
      overallScore: 70,
      answers: [],
    });
    expect(system).toContain('"strengths"');
    expect(system).toContain('"weaknesses"');
    expect(system).toContain('"recommendations"');
  });
});
