import { z } from "zod";

export const startSessionSchema = z.object({
  resumeId: z.string().optional(),
  role: z.string().min(1, "Role is required"),
  interviewType: z.enum(["Technical", "Behavioral", "System Design"]).default("Technical"),
  difficulty: z.enum(["Junior", "Mid", "Senior"]).default("Mid"),
});

export const getQuestionSchema = z.object({
  sessionId: z.string().min(1, "Session ID is required"),
});

export const submitAnswerSchema = z.object({
  sessionId: z.string().min(1, "Session ID is required"),
  questionId: z.string().min(1, "Question ID is required"),
  answer: z.string().default(""),
  responseTimeSeconds: z.coerce.number().int().positive().default(30),
});

export const fileUploadSchema = z.object({
  file: z.instanceof(File, { message: "File is required" }).refine(
    (f) => {
      const ext = f.name.split(".").pop()?.toLowerCase();
      return ext && ["pdf", "docx", "doc", "txt"].includes(ext);
    },
    { message: "Invalid file format. Please upload a PDF, DOCX, or TXT file." }
  ),
});
