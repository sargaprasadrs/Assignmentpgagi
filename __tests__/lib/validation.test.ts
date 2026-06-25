import { describe, it, expect } from "vitest";
import { startSessionSchema, submitAnswerSchema, getQuestionSchema } from "@/lib/validation";

describe("startSessionSchema", () => {
  it("accepts valid input with all fields", () => {
    const result = startSessionSchema.safeParse({
      role: "Frontend Engineer",
      interviewType: "Technical",
      difficulty: "Senior",
      resumeId: "res_abc123",
    });
    expect(result.success).toBe(true);
  });

  it("accepts input with default values", () => {
    const result = startSessionSchema.safeParse({ role: "Backend Engineer" });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.interviewType).toBe("Technical");
      expect(result.data.difficulty).toBe("Mid");
    }
  });

  it("rejects empty role", () => {
    const result = startSessionSchema.safeParse({ role: "" });
    expect(result.success).toBe(false);
  });

  it("rejects invalid interviewType", () => {
    const result = startSessionSchema.safeParse({
      role: "Engineer",
      interviewType: "Invalid",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid difficulty", () => {
    const result = startSessionSchema.safeParse({
      role: "Engineer",
      difficulty: "Expert",
    });
    expect(result.success).toBe(false);
  });
});

describe("submitAnswerSchema", () => {
  it("accepts valid input", () => {
    const result = submitAnswerSchema.safeParse({
      sessionId: "sess_abc",
      questionId: "q_123",
      answer: "My detailed answer...",
      responseTimeSeconds: 45,
    });
    expect(result.success).toBe(true);
  });

  it("uses default responseTimeSeconds", () => {
    const result = submitAnswerSchema.safeParse({
      sessionId: "sess_abc",
      questionId: "q_123",
      answer: "Test",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.responseTimeSeconds).toBe(30);
    }
  });

  it("rejects missing sessionId", () => {
    const result = submitAnswerSchema.safeParse({ questionId: "q_123" });
    expect(result.success).toBe(false);
  });

  it("rejects missing questionId", () => {
    const result = submitAnswerSchema.safeParse({ sessionId: "sess_abc" });
    expect(result.success).toBe(false);
  });
});

describe("getQuestionSchema", () => {
  it("accepts valid sessionId", () => {
    const result = getQuestionSchema.safeParse({ sessionId: "sess_abc" });
    expect(result.success).toBe(true);
  });

  it("rejects empty sessionId", () => {
    const result = getQuestionSchema.safeParse({ sessionId: "" });
    expect(result.success).toBe(false);
  });

  it("rejects missing sessionId", () => {
    const result = getQuestionSchema.safeParse({});
    expect(result.success).toBe(false);
  });
});
