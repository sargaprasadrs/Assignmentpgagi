import { NextRequest, NextResponse } from "next/server";
import { resumes, resumeEmbeddings } from "@/app/api/mockDb";
import { Resume } from "@/types";
import { parseResumeFile } from "@/lib/resume-parser";
import { generateEmbedding, prepareEmbeddingText } from "@/lib/embeddings";
import { logger } from "@/lib/logger";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json(
        { error: "No file was uploaded." },
        { status: 400 }
      );
    }

    const filename = file.name;
    const fileExtension = filename.split(".").pop()?.toLowerCase();

    const validExtensions = ["pdf", "docx", "doc", "txt"];
    if (!fileExtension || !validExtensions.includes(fileExtension)) {
      return NextResponse.json(
        { error: "Invalid file format. Please upload a PDF, DOCX, or TXT file." },
        { status: 400 }
      );
    }

    const parsed = await parseResumeFile(file, filename);

    const id = "res_" + Math.random().toString(36).substring(2, 9);
    const resumeData: Resume = {
      id,
      name: parsed.name || "Unknown Candidate",
      email: parsed.email || `${id}@example.com`,
      skills: parsed.skills,
      experience: parsed.experience,
      filename,
    };

    resumes[id] = resumeData;

    const embedding = await generateEmbedding(prepareEmbeddingText(resumeData));
    if (embedding) {
      resumeEmbeddings.set(id, embedding);
      logger.info("Embedding generated", { id, dimensions: embedding.length });
    }

    logger.info("Resume parsed successfully", {
      id,
      name: resumeData.name,
      skillsCount: resumeData.skills.length,
      experienceCount: resumeData.experience.length,
      hasEmbedding: !!embedding,
    });

    return NextResponse.json(resumeData);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    logger.error("Upload error", { error: message });
    return NextResponse.json(
      { error: "Failed to parse and upload resume. " + message },
      { status: 500 }
    );
  }
}
