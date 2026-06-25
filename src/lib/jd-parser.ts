import { detectSkills } from "@/lib/skills";

export interface ParsedJob {
  title: string;
  company: string;
  skills: string[];
  experienceLevel: string;
  education: string[];
  responsibilities: string[];
  raw: string;
}

export interface JobPost {
  id: string;
  title: string;
  company: string;
  skills: string[];
  experienceLevel: string;
  education: string[];
  responsibilities: string[];
  description: string;
  createdAt: string;
}

const LEVEL_KEYWORDS: Record<string, RegExp[]> = {
  Intern: [/intern/i, /internship/i],
  Junior: [/junior/i, /entry.level/i, /associate/i, /jr\.?\b/i],
  Mid: [/mid.level/i, /mid/i, /intermediate/i, /ii\b/, /level\s*2/i],
  Senior: [/senior/i, /sr\.?\b/i, /lead/i, /staff/i, /principal/i, /iii\b/, /level\s*3/i],
  Lead: [/head of/i, /vp\b/, /vice president/i, /director/i, /manager/i, /architect/i, /principal/i],
};

const COMPANY_PATTERNS = [
  /(?:^|\n)\s*(?:at|@|company)\s*:?\s*(.+?)[\n\r]/i,
  /(?:^|\n)(?:company|organization|employer)\s*:?\s*(.+?)[\n\r]/i,
];

const TITLE_PATTERNS = [
  /(?:^|\n)\s*(?:job\s*title|title|position|role)\s*:?\s*(.+?)[\n\r]/i,
  /(?:^|\n)(?:we.are.looking.for|hiring)\s+(?:a|an)?\s*(.+?)[\n\r]/i,
];

const EDUCATION_PATTERNS = [
  /(?:bachelor|master|phd|doctorate|b\.?s\.?|m\.?s\.?|b\.?a\.?|m\.?a\.?|b\.?eng\.?|m\.?eng\.?)/gi,
  /(?:degree|bachelor's|master's|ph\.?d\.?)/gi,
  /(?:computer\s*science|engineering|related\s*field)/gi,
];

function extractTitle(text: string): string {
  for (const pattern of TITLE_PATTERNS) {
    const match = text.match(pattern);
    if (match?.[1]) {
      return match[1].trim();
    }
  }

  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  for (const line of lines) {
    if (line.length < 100 && /^[A-Z]/.test(line) && !line.endsWith(".")) {
      const lower = line.toLowerCase();
      if (
        (lower.includes("engineer") || lower.includes("developer") ||
         lower.includes("manager") || lower.includes("scientist") ||
         lower.includes("analyst") || lower.includes("designer") ||
         lower.includes("architect") || lower.includes("lead") ||
         lower.includes("director") || lower.includes("intern")) &&
        !lower.includes("summary") && !lower.includes("objective")
      ) {
        return line;
      }
    }
  }

  return lines[0] || "Unknown Position";
}

function extractCompany(text: string): string {
  for (const pattern of COMPANY_PATTERNS) {
    const match = text.match(pattern);
    if (match?.[1]) {
      return match[1].trim();
    }
  }
  return "";
}

function extractExperienceLevel(text: string): string {
  for (const [level, patterns] of Object.entries(LEVEL_KEYWORDS)) {
    for (const pattern of patterns) {
      if (pattern.test(text)) return level;
    }
  }
  return "Mid";
}

function extractEducation(text: string): string[] {
  const found: string[] = [];
  for (const pattern of EDUCATION_PATTERNS) {
    const matches = text.match(pattern);
    if (matches) {
      for (const m of matches) {
        const normalized = m.trim();
        if (!found.includes(normalized)) found.push(normalized);
      }
    }
  }
  return found;
}

function extractResponsibilities(text: string): string[] {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const responsibilities: string[] = [];
  let inResponsibilityBlock = false;

  const sectionHeaders = /^(responsibilities|what you.ll do|key duties|day.to.day|the role|about the role|job description)/i;
  const bulletIndicators = /^[-–*•·◆◇►→]/;
  const numberedIndicators = /^\d+[\.\)]\s*/;
  const actionVerb = /^(design|develop|build|lead|manage|create|implement|drive|own|establish|define|architect|mentor|collaborate|analyze|optimize|improve|maintain|support|write|test|deploy|monitor|troubleshoot|research|evaluate|coordinate|deliver|ensure|identify)/i;

  let foundSection = false;
  for (const line of lines) {
    if (!foundSection && sectionHeaders.test(line)) {
      foundSection = true;
      inResponsibilityBlock = true;
      continue;
    }

    if (inResponsibilityBlock) {
      const isNewSection = /^(requirements|qualifications|skills|benefits|compensation|about us|apply|how to apply)/i.test(line);
      if (isNewSection) break;

      if (bulletIndicators.test(line)) {
        const cleaned = line.replace(bulletIndicators, "").trim();
        if (cleaned.length > 10) responsibilities.push(cleaned);
      } else if (numberedIndicators.test(line)) {
        const cleaned = line.replace(numberedIndicators, "").trim();
        if (cleaned.length > 10) responsibilities.push(cleaned);
      } else if (actionVerb.test(line) && line.length > 15) {
        responsibilities.push(line);
      }
    }
  }

  return responsibilities;
}

export function parseJobDescription(text: string): ParsedJob {
  const title = extractTitle(text);
  const company = extractCompany(text);
  const skills = detectSkills(text);
  const experienceLevel = extractExperienceLevel(text);
  const education = extractEducation(text);
  const responsibilities = extractResponsibilities(text);

  return { title, company, skills, experienceLevel, education, responsibilities, raw: text };
}
