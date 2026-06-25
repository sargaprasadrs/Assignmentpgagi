import axios from "axios";
import { Resume, Session, Question, AnswerResponse, SessionSummary, CandidateSearchResponse, JobPost, CreateJobRequest } from "@/types";

const api = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json",
  },
});

export const uploadResume = async (file: File): Promise<Resume> => {
  const formData = new FormData();
  formData.append("file", file);
  const response = await api.post<Resume>("/resume/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

export interface StartSessionParams {
  resumeId?: string;
  role: string;
  interviewType: string;
  difficulty: string;
}

export interface StartSessionResponse {
  sessionId: string;
  totalQuestions: number;
}

export const startSession = async (params: StartSessionParams): Promise<StartSessionResponse> => {
  const response = await api.post<StartSessionResponse>("/session/start", {
    resume_id: params.resumeId,
    role: params.role,
    interview_type: params.interviewType,
    difficulty: params.difficulty,
  });
  return response.data;
};

export const getQuestion = async (sessionId: string): Promise<Question> => {
  const response = await api.post<Question>("/interview/question", {
    session_id: sessionId,
  });
  return response.data;
};

export interface SubmitAnswerParams {
  sessionId: string;
  questionId: string;
  answer: string;
  responseTimeSeconds: number;
}

export const submitAnswer = async (params: SubmitAnswerParams): Promise<AnswerResponse> => {
  const response = await api.post<AnswerResponse>("/interview/answer", {
    session_id: params.sessionId,
    question_id: params.questionId,
    answer: params.answer,
    response_time_seconds: params.responseTimeSeconds,
  });
  return response.data;
};

export const getSummary = async (sessionId: string): Promise<SessionSummary> => {
  const response = await api.get<SessionSummary>(`/summary/${sessionId}`);
  return response.data;
};

export const searchCandidates = async (query: string, topK = 10): Promise<CandidateSearchResponse> => {
  const response = await api.get<CandidateSearchResponse>(
    `/candidates/search?q=${encodeURIComponent(query)}&topK=${topK}`
  );
  return response.data;
};

export const createJob = async (params: CreateJobRequest): Promise<JobPost> => {
  const response = await api.post<JobPost>("/jobs", params);
  return response.data;
};

export const listJobs = async (): Promise<{ jobs: JobPost[]; total: number }> => {
  const response = await api.get<{ jobs: JobPost[]; total: number }>("/jobs");
  return response.data;
};

export const getJob = async (id: string): Promise<JobPost> => {
  const response = await api.get<JobPost>(`/jobs/${id}`);
  return response.data;
};

export const deleteJob = async (id: string): Promise<void> => {
  await api.delete(`/jobs/${id}`);
};
