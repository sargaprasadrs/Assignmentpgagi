import { detectSkills } from "@/lib/skills";
import { logger } from "@/lib/logger";

export interface ParsedResume {
  name: string;
  email: string;
  phone: string;
  skills: string[];
  experience: string[];
}

function extractEmail(text: string): string {
  const regex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
  const match = text.match(regex);
  return match ? match[0].trim() : "";
}

function extractPhone(text: string): string {
  const regex = /(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/;
  const match = text.match(regex);
  return match ? match[0].trim() : "";
}

function extractName(text: string): string {
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  for (const line of lines) {
    if (
      line.includes("@") ||
      line.match(/^\d/) ||
      line.match(/^(phone|email|address|linkedin|github)/i) ||
      line.length > 40
    ) {
      continue;
    }

    const words = line.split(/\s+/);
    if (words.length >= 2 && words.length <= 5) {
      const hasCapital = words.filter((w) => /^[A-Z]/.test(w)).length >= 2;
      if (hasCapital) {
        return line;
      }
    }
  }

  return lines[0] || "";
}

function extractExperience(text: string): string[] {
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const datePattern =
    /\b(19|20)\d{2}\s*[-–—to]+\s*(present|current|now|(?:19|20)\d{2})\b/i;

  const experienceIndicators = [
    /engineer/i,
    /developer/i,
    /manager/i,
    /director/i,
    /lead/i,
    /architect/i,
    /analyst/i,
    /scientist/i,
    /intern/i,
    /fellowship/i,
    /consultant/i,
    /specialist/i,
    /coordinator/i,
    /assistant/i,
    /associate/i,
    /officer/i,
    /head of/i,
    /founder/i,
    /co-founder/i,
    /owner/i,
    /president/i,
    /vp\b/i,
    /vice president/i,
    /principal/i,
    /staff/i,
    /senior/i,
    /junior/i,
    /mid/i,
  ];

  const experienceLines: string[] = [];
  let inExperienceBlock = false;
  let currentEntry = "";

  for (const line of lines) {
    const hasDate = datePattern.test(line);
    const isTitle = experienceIndicators.some((p) => p.test(line));
    const isAtCompany = /\b(at|@)\b/i.test(line);

    if (hasDate || (isTitle && isAtCompany)) {
      if (currentEntry) {
        experienceLines.push(currentEntry.trim());
      }
      currentEntry = line;
      inExperienceBlock = true;
    } else if (inExperienceBlock) {
      const isNewSection =
        /^(education|skills|projects|certifications|languages|summary|objective|profile|interests|volunteer)/i.test(
          line
        );
      if (isNewSection) {
        if (currentEntry) {
          experienceLines.push(currentEntry.trim());
        }
        currentEntry = "";
        inExperienceBlock = false;
      } else {
        currentEntry += " " + line;
      }
    }
  }

  if (currentEntry) {
    experienceLines.push(currentEntry.trim());
  }

  const dateRangeRegex =
    /\b(19|20)\d{2}\s*[-–—]+\s*(present|current|(?:19|20)\d{2})\b/i;

  return experienceLines.filter((entry) => dateRangeRegex.test(entry));
}

function extractFromText(text: string): ParsedResume {
  const email = extractEmail(text);
  const phone = extractPhone(text);
  const name = extractName(text);
  const skills = detectSkills(text);
  const experience = extractExperience(text);

  return { name, email, phone, skills, experience };
}

export async function parseResumeBuffer(
  buffer: Buffer,
  filename: string
): Promise<ParsedResume> {
  const ext = filename.split(".").pop()?.toLowerCase() || "";
  let text = "";

  try {
    if (ext === "pdf") {
      const pdfParse = (await import("pdf-parse")).default;
      const data = await pdfParse(buffer);
      text = data.text || "";
    } else if (ext === "docx") {
      const mammoth = await import("mammoth");
      const result = await mammoth.extractRawText({ buffer: buffer });
      text = result.value || "";
    } else if (ext === "txt") {
      text = buffer.toString("utf-8");
    } else {
      throw new Error(`Unsupported file extension: ${ext}`);
    }
  } catch (err) {
    logger.error("Text extraction failed", {
      filename,
      error: err instanceof Error ? err.message : String(err),
    });
    throw err;
  }

  if (!text.trim()) {
    throw new Error("No text could be extracted from the file");
  }

  return extractFromText(text);
}

export async function parseResumeFile(
  file: File,
  filename: string
): Promise<ParsedResume> {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  return parseResumeBuffer(buffer, filename);
}
