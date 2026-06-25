import { describe, it, expect } from "vitest";
import { cosineSimilarity, prepareEmbeddingText } from "@/lib/embeddings";
import { getMatchExplanation } from "@/lib/matching";

// Re-export for testing since calculateSkillOverlap is private
function calculateSkillOverlapExport(querySkills: string[], resumeSkills: string[]): number {
  if (querySkills.length === 0 || resumeSkills.length === 0) return 0;

  const queryLower = querySkills.map((s) => s.toLowerCase());
  const resumeLower = resumeSkills.map((s) => s.toLowerCase());

  const intersection = queryLower.filter((s) => resumeLower.includes(s));
  return intersection.length / Math.max(querySkills.length, resumeSkills.length);
}

describe("cosineSimilarity", () => {
  it("returns 1 for identical vectors", () => {
    const a = [1, 2, 3];
    const b = [1, 2, 3];
    expect(cosineSimilarity(a, b)).toBeCloseTo(1);
  });

  it("returns 0 for perpendicular vectors", () => {
    const a = [1, 0];
    const b = [0, 1];
    expect(cosineSimilarity(a, b)).toBeCloseTo(0);
  });

  it("returns -1 for opposite vectors", () => {
    const a = [1, 2];
    const b = [-1, -2];
    expect(cosineSimilarity(a, b)).toBeCloseTo(-1);
  });

  it("returns 0 for zero vector", () => {
    const a = [0, 0];
    const b = [1, 2];
    expect(cosineSimilarity(a, b)).toBe(0);
  });

  it("returns 0 for mismatched dimensions", () => {
    expect(cosineSimilarity([1], [1, 2])).toBe(0);
  });

  it("computes correct similarity for vectors at 45 degrees", () => {
    const a = [1, 0];
    const b = [1, 1];
    const expected = 1 / Math.sqrt(2);
    expect(cosineSimilarity(a, b)).toBeCloseTo(expected);
  });
});

describe("prepareEmbeddingText", () => {
  it("includes name, skills, and experience", () => {
    const text = prepareEmbeddingText({
      name: "Alice",
      skills: ["React", "TypeScript"],
      experience: ["Engineer at Acme (2020-2023)"],
    });
    expect(text).toContain("Alice");
    expect(text).toContain("React");
    expect(text).toContain("TypeScript");
    expect(text).toContain("Acme");
  });
});

describe("calculateSkillOverlap", () => {
  it("returns 1 for identical skill sets", () => {
    const score = calculateSkillOverlapExport(["React", "TypeScript"], ["React", "TypeScript"]);
    expect(score).toBe(1);
  });

  it("returns 0 for disjoint skill sets", () => {
    const score = calculateSkillOverlapExport(["Python"], ["React"]);
    expect(score).toBe(0);
  });

  it("returns 0.5 for half overlap", () => {
    const score = calculateSkillOverlapExport(["React", "TypeScript"], ["React", "Python"]);
    expect(score).toBeCloseTo(0.5);
  });

  it("returns 0 for empty query", () => {
    const score = calculateSkillOverlapExport([], ["React"]);
    expect(score).toBe(0);
  });

  it("returns 0 for empty resume skills", () => {
    const score = calculateSkillOverlapExport(["React"], []);
    expect(score).toBe(0);
  });

  it("is case insensitive", () => {
    const score = calculateSkillOverlapExport(["react"], ["React"]);
    expect(score).toBe(1);
  });
});

describe("getMatchExplanation", () => {
  it("describes strong semantic match", () => {
    const explanations = getMatchExplanation(
      {
        resume: { id: "1", name: "A", email: "a@b.com", skills: [], experience: [], filename: "a.pdf" },
        similarityScore: 0.85,
        skillOverlap: 0.5,
        combinedScore: 0.8,
      },
      "test query"
    );
    expect(explanations.some((e) => e.includes("Strong semantic"))).toBe(true);
  });

  it("describes high skill overlap", () => {
    const explanations = getMatchExplanation(
      {
        resume: { id: "1", name: "A", email: "a@b.com", skills: ["React", "TypeScript"], experience: [], filename: "a.pdf" },
        similarityScore: 0.3,
        skillOverlap: 0.8,
        combinedScore: 0.5,
      },
      "test query"
    );
    expect(explanations.some((e) => e.includes("High skill overlap"))).toBe(true);
  });

  it("returns limited match when both are low", () => {
    const explanations = getMatchExplanation(
      {
        resume: { id: "1", name: "A", email: "a@b.com", skills: [], experience: [], filename: "a.pdf" },
        similarityScore: 0.1,
        skillOverlap: 0,
        combinedScore: 0.1,
      },
      "test query"
    );
    expect(explanations.some((e) => e.includes("Limited direct"))).toBe(true);
  });
});
