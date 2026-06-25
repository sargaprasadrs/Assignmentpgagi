import OpenAI from "openai";
import { logger } from "@/lib/logger";
import {
  buildEvaluationMessages,
  buildSummaryMessages,
  EvaluationInput,
  SummaryInput,
} from "@/lib/prompts";

const MODEL = "gpt-4o-mini";

let client: OpenAI | null = null;

export function isLLMAvailable(): boolean {
  return !!process.env.OPENAI_API_KEY;
}

function getClient(): OpenAI | null {
  if (client) return client;

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return null;
  }

  client = new OpenAI({ apiKey });
  return client;
}

async function jsonCompletion(
  system: string,
  user: string,
  maxTokens = 600
): Promise<string | null> {
  const c = getClient();
  if (!c) return null;

  try {
    const response = await c.chat.completions.create({
      model: MODEL,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
      max_tokens: maxTokens,
    });

    return response.choices[0]?.message?.content ?? null;
  } catch (error) {
    logger.error("LLM call failed", {
      error: error instanceof Error ? error.message : String(error),
    });
    return null;
  }
}

export async function evaluateAnswerLLM(
  input: EvaluationInput
): Promise<{ score: number; feedback: string } | null> {
  const { system, user } = buildEvaluationMessages(input);
  const content = await jsonCompletion(system, user);

  if (!content) return null;

  try {
    const parsed = JSON.parse(content);

    if (typeof parsed.score !== "number" || typeof parsed.feedback !== "string") {
      logger.warn("LLM returned unexpected shape", { content });
      return null;
    }

    return {
      score: Math.round(Math.max(0, Math.min(100, parsed.score))),
      feedback: parsed.feedback.trim(),
    };
  } catch {
    logger.warn("Failed to parse LLM JSON response", { content });
    return null;
  }
}

export async function generateSummaryLLM(
  input: SummaryInput
): Promise<{
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
} | null> {
  const { system, user } = buildSummaryMessages(input);
  const content = await jsonCompletion(system, user, 800);

  if (!content) return null;

  try {
    const parsed = JSON.parse(content);

    if (
      !Array.isArray(parsed.strengths) ||
      !Array.isArray(parsed.weaknesses) ||
      !Array.isArray(parsed.recommendations)
    ) {
      logger.warn("LLM summary returned unexpected shape", { content });
      return null;
    }

    return {
      strengths: parsed.strengths.slice(0, 3),
      weaknesses: parsed.weaknesses.slice(0, 3),
      recommendations: parsed.recommendations.slice(0, 3),
    };
  } catch {
    logger.warn("Failed to parse LLM summary JSON", { content });
    return null;
  }
}
