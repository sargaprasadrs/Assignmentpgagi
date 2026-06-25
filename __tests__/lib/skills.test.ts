import { describe, it, expect } from "vitest";
import { detectSkills } from "@/lib/skills";

describe("detectSkills", () => {
  it("detects TypeScript when mentioned in text", () => {
    const skills = detectSkills("I use TypeScript every day");
    expect(skills).toContain("TypeScript");
  });

  it("detects React when mentioned in text", () => {
    const skills = detectSkills("Built UIs with React and Redux");
    expect(skills).toContain("React");
  });

  it("detects multiple skills from resume text", () => {
    const text = `
      Experienced full-stack developer proficient in TypeScript, React, Node.js, PostgreSQL, and Docker.
      Also familiar with AWS, Python, and Machine Learning.
    `;
    const skills = detectSkills(text);
    expect(skills).toContain("TypeScript");
    expect(skills).toContain("React");
    expect(skills).toContain("Node.js");
    expect(skills).toContain("PostgreSQL");
    expect(skills).toContain("Docker");
    expect(skills).toContain("AWS");
    expect(skills).toContain("Python");
    expect(skills).toContain("Machine Learning");
  });

  it("returns empty array for text with no matching skills", () => {
    const skills = detectSkills("I like cooking and gardening");
    expect(skills).toEqual([]);
  });

  it("is case insensitive", () => {
    const skills = detectSkills("react developer");
    expect(skills).toContain("React");
  });

  it("does not return duplicates", () => {
    const skills = detectSkills("React is great. I love React.");
    expect(skills.filter((s) => s === "React").length).toBe(1);
  });

  it("returns skills sorted alphabetically", () => {
    const skills = detectSkills("I know Python, AWS, Docker, and React");
    expect(skills).toEqual(["AWS", "Docker", "Python", "React"]);
  });
});
