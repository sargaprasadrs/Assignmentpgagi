import { resumeEmbeddings } from "@/app/api/mockDb";
import { cosineSimilarity, generateEmbedding } from "@/lib/embeddings";
import { Resume } from "@/types";
import { logger } from "@/lib/logger";

export interface MatchResult {
  resume: Resume;
  similarityScore: number;
  skillOverlap: number;
  combinedScore: number;
}

export interface SearchFilters {
  role?: string;
  skills?: string[];
  minScore?: number;
}

function calculateSkillOverlap(querySkills: string[], resumeSkills: string[]): number {
  if (querySkills.length === 0 || resumeSkills.length === 0) return 0;

  const queryLower = querySkills.map((s) => s.toLowerCase());
  const resumeLower = resumeSkills.map((s) => s.toLowerCase());

  const intersection = queryLower.filter((s) => resumeLower.includes(s));
  return intersection.length / Math.max(querySkills.length, resumeSkills.length);
}

export async function searchCandidates(
  query: string,
  resumes: Resume[],
  filters?: SearchFilters,
  topK: number = 10
): Promise<MatchResult[]> {
  if (resumes.length === 0) return [];

  let filtered = resumes;

  if (filters?.role) {
    const roleLower = filters.role.toLowerCase();
    filtered = filtered.filter((r) =>
      r.skills.some((s) => s.toLowerCase().includes(roleLower))
    );
  }

  if (filters?.minScore !== undefined) {
    filtered = filtered.filter((r) => r.skills.length >= filters.minScore!);
  }

  const queryEmbedding = await generateEmbedding(query);

  const queryTerms = query
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length > 2);

  const results: MatchResult[] = [];

  for (const resume of filtered) {
    let similarityScore = 0;

    if (queryEmbedding) {
      const resumeEmbedding = resumeEmbeddings.get(resume.id);
      if (resumeEmbedding) {
        similarityScore = cosineSimilarity(queryEmbedding, resumeEmbedding);
      }
    }

    const skillOverlap = calculateSkillOverlap(queryTerms, resume.skills);

    const combinedScore = queryEmbedding
      ? similarityScore * 0.7 + skillOverlap * 0.3
      : skillOverlap;

    results.push({
      resume,
      similarityScore,
      skillOverlap,
      combinedScore,
    });
  }

  results.sort((a, b) => b.combinedScore - a.combinedScore);

  return results.slice(0, topK);
}

export function getMatchExplanation(
  result: MatchResult,
  query: string
): string[] {
  const explanations: string[] = [];

  if (result.similarityScore > 0.7) {
    explanations.push("Strong semantic match with the search criteria");
  } else if (result.similarityScore > 0.4) {
    explanations.push("Moderate semantic relevance to the search criteria");
  }

  if (result.skillOverlap > 0.5) {
    explanations.push("High skill overlap with the search requirements");
  } else if (result.skillOverlap > 0.2) {
    explanations.push("Partial skill match");
  }

  if (explanations.length === 0) {
    explanations.push("Limited direct match to search criteria");
  }

  return explanations;
}
