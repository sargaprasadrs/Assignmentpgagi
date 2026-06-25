export interface Resume {
  id: string;
  name: string;
  email: string;
  skills: string[];
  experience: string[];
  filename: string;
}

export interface Session {
  sessionId: string;
  resumeId?: string;
  role: string;
  interviewType: string;
  difficulty: string;
  currentQuestionIndex: number;
  totalQuestions: number;
}

export interface Question {
  questionId: string;
  text: string;
  type: string;
  index: number; // 1-indexed
  total: number;
}

export interface AnswerResponse {
  nextQuestionId: string | null;
  feedback: string;
  score: number;
  isFinished: boolean;
}

export interface InterviewAnswer {
  questionId: string;
  questionText: string;
  answerText: string;
  feedback: string;
  score: number;
  responseTimeSeconds: number;
}

export interface SessionSummary {
  sessionId: string;
  candidateName: string;
  role: string;
  difficulty: string;
  overallScore: number;
  answers: InterviewAnswer[];
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  completedAt: string;
}

export interface CandidateSearchResult {
  resume: Resume;
  similarityScore: number;
  skillOverlap: number;
  combinedScore: number;
  explanations: string[];
}

export interface CandidateSearchResponse {
  results: CandidateSearchResult[];
  total: number;
  query: string;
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

export interface CreateJobRequest {
  description: string;
  title?: string;
  company?: string;
}
