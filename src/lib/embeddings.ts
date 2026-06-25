import OpenAI from "openai";
import { logger } from "@/lib/logger";

const EMBEDDING_MODEL = "text-embedding-3-small";

let client: OpenAI | null = null;

function getClient(): OpenAI | null {
  if (client) return client;

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  client = new OpenAI({ apiKey });
  return client;
}

export function isEmbeddingAvailable(): boolean {
  return !!process.env.OPENAI_API_KEY;
}

export async function generateEmbedding(text: string): Promise<number[] | null> {
  const c = getClient();
  if (!c) return null;

  try {
    const response = await c.embeddings.create({
      model: EMBEDDING_MODEL,
      input: text.slice(0, 8000),
    });

    return response.data[0]?.embedding ?? null;
  } catch (error) {
    logger.error("Embedding generation failed", {
      error: error instanceof Error ? error.message : String(error),
    });
    return null;
  }
}

export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) return 0;

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dotProduct / denom;
}

export function prepareEmbeddingText(resume: {
  name: string;
  skills: string[];
  experience: string[];
}): string {
  const parts: string[] = [];

  parts.push(`Candidate: ${resume.name}`);
  parts.push(`Skills: ${resume.skills.join(", ")}`);

  for (const exp of resume.experience) {
    parts.push(exp);
  }

  return parts.join("\n");
}
