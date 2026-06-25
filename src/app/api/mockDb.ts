import { Session, Question, SessionSummary, Resume, InterviewAnswer, JobPost } from "@/types";

// In-memory mock database
export const resumes: Record<string, Resume> = {};
export const sessions: Record<string, Session> = {};
export const sessionAnswers: Record<string, InterviewAnswer[]> = {};
export const sessionQuestions: Record<string, MockQuestion[]> = {};
export const resumeEmbeddings: Map<string, number[]> = new Map();
export const jobs: JobPost[] = [];
let jobIdCounter = 1;

export interface MockQuestion {
  id: string;
  role: string;
  type: string; // "Technical" | "Behavioral" | "System Design"
  difficulty: string; // "Junior" | "Mid" | "Senior"
  text: string;
}

export const MOCK_QUESTIONS: MockQuestion[] = [
  // --- FRONTEND ENGINEER ---
  {
    id: "fe-tech-1",
    role: "Frontend Engineer",
    type: "Technical",
    difficulty: "Junior",
    text: "Explain the difference between `let`, `const`, and `var` in JavaScript, and what 'hoisting' is."
  },
  {
    id: "fe-tech-2",
    role: "Frontend Engineer",
    type: "Technical",
    difficulty: "Junior",
    text: "What is the Virtual DOM and how does React use it to optimize rendering performance?"
  },
  {
    id: "fe-tech-3",
    role: "Frontend Engineer",
    type: "Technical",
    difficulty: "Junior",
    text: "How do you handle responsiveness in CSS? Explain the difference between Flexbox and CSS Grid."
  },
  {
    id: "fe-tech-4",
    role: "Frontend Engineer",
    type: "Technical",
    difficulty: "Mid",
    text: "Explain React's hook lifecycle. What are the rules of hooks, and when would you use `useMemo` versus `useCallback`?"
  },
  {
    id: "fe-tech-5",
    role: "Frontend Engineer",
    type: "Technical",
    difficulty: "Mid",
    text: "How do you manage global state in a large React application? Compare Context API with tools like Redux or Zustand."
  },
  {
    id: "fe-tech-6",
    role: "Frontend Engineer",
    type: "Technical",
    difficulty: "Mid",
    text: "What is CORS (Cross-Origin Resource Sharing) and how can you resolve CORS issues during development and in production?"
  },
  {
    id: "fe-tech-7",
    role: "Frontend Engineer",
    type: "Technical",
    difficulty: "Senior",
    text: "Describe your strategy for optimizing Core Web Vitals (LCP, FID/INP, CLS) on a high-traffic Next.js application."
  },
  {
    id: "fe-tech-8",
    role: "Frontend Engineer",
    type: "Technical",
    difficulty: "Senior",
    text: "How would you design a scalable micro-frontend architecture? What are the key trade-offs in terms of bundling, styling, and state sharing?"
  },
  {
    id: "fe-tech-9",
    role: "Frontend Engineer",
    type: "Technical",
    difficulty: "Senior",
    text: "Explain the React 19 concurrent features, Server Actions, and React Server Components (RSC) vs Client Components."
  },
  // Behavioral
  {
    id: "fe-beh-1",
    role: "Frontend Engineer",
    type: "Behavioral",
    difficulty: "Mid",
    text: "Describe a time when you had a disagreement with a designer about a UI implementation. How did you resolve it?"
  },
  {
    id: "fe-beh-2",
    role: "Frontend Engineer",
    type: "Behavioral",
    difficulty: "Senior",
    text: "Tell me about a time you had to deliver a critical frontend feature on a very tight deadline. What trade-offs did you make?"
  },
  // System Design
  {
    id: "fe-sys-1",
    role: "Frontend Engineer",
    type: "System Design",
    difficulty: "Mid",
    text: "Design a real-time collaborative rich text editor like Google Docs. Focus on frontend real-time updates and synchronization."
  },
  {
    id: "fe-sys-2",
    role: "Frontend Engineer",
    type: "System Design",
    difficulty: "Senior",
    text: "Design the frontend architecture for an analytics dashboard receiving 10,000 data points per second. How do you prevent DOM lag?"
  },

  // --- FULLSTACK ENGINEER ---
  {
    id: "fs-tech-1",
    role: "Fullstack Engineer",
    type: "Technical",
    difficulty: "Mid",
    text: "Explain the event-loop in Node.js. How does it handle non-blocking I/O operations?"
  },
  {
    id: "fs-tech-2",
    role: "Fullstack Engineer",
    type: "Technical",
    difficulty: "Mid",
    text: "What is database indexing? How does it speed up queries, and what are the overhead trade-offs?"
  },
  {
    id: "fs-tech-3",
    role: "Fullstack Engineer",
    type: "Technical",
    difficulty: "Senior",
    text: "How do you handle distributed transactions across multiple microservices? Explain the Saga pattern vs 2PC (Two-Phase Commit)."
  },
  {
    id: "fs-tech-4",
    role: "Fullstack Engineer",
    type: "Technical",
    difficulty: "Senior",
    text: "What are WebSockets and SSE (Server-Sent Events)? How do you scale a WebSocket server to support 50,000 concurrent active connections?"
  },
  {
    id: "fs-sys-1",
    role: "Fullstack Engineer",
    type: "System Design",
    difficulty: "Mid",
    text: "Design a high-performance URL shortening service like Bit.ly. Address scale, custom aliases, analytics, and database choice."
  },
  {
    id: "fs-sys-2",
    role: "Fullstack Engineer",
    type: "System Design",
    difficulty: "Senior",
    text: "Design a video streaming platform like Netflix. Discuss video encoding, global CDN delivery, storage, and recommendation queries."
  },
  {
    id: "fs-beh-1",
    role: "Fullstack Engineer",
    type: "Behavioral",
    difficulty: "Mid",
    text: "Describe a production incident that occurred due to a bug you introduced. How did you debug, mitigate, and prevent it in the future?"
  },

  // --- PRODUCT MANAGER ---
  {
    id: "pm-tech-1",
    role: "Product Manager",
    type: "Technical",
    difficulty: "Mid",
    text: "How do you prioritize your product roadmap when balancing tech debt, customer requests, and business goals?"
  },
  {
    id: "pm-tech-2",
    role: "Product Manager",
    type: "Technical",
    difficulty: "Senior",
    text: "What metrics would you track to evaluate the success of a new AI-powered search feature for an e-commerce platform?"
  },
  {
    id: "pm-sys-1",
    role: "Product Manager",
    type: "System Design",
    difficulty: "Mid",
    text: "Walk me through how you would design and launch a new food delivery app in a highly competitive market."
  },
  {
    id: "pm-beh-1",
    role: "Product Manager",
    type: "Behavioral",
    difficulty: "Mid",
    text: "How do you say 'no' to an important stakeholder who requests a feature that doesn't align with the product vision?"
  },

  // --- DATA SCIENTIST ---
  {
    id: "ds-tech-1",
    role: "Data Scientist",
    type: "Technical",
    difficulty: "Mid",
    text: "Explain the difference between overfitting and underfitting. What techniques do you use to combat overfitting?"
  },
  {
    id: "ds-tech-2",
    role: "Data Scientist",
    type: "Technical",
    difficulty: "Senior",
    text: "What are the trade-offs between gradient-boosted trees (like XGBoost) and neural networks for structured/tabular data?"
  },
  {
    id: "ds-sys-1",
    role: "Data Scientist",
    type: "System Design",
    difficulty: "Senior",
    text: "Design a recommendation system for a movie platform. How do you handle cold start problems for new users and items?"
  },
  {
    id: "ds-beh-1",
    role: "Data Scientist",
    type: "Behavioral",
    difficulty: "Mid",
    text: "How do you explain a complex machine learning model's prediction (e.g. why a loan was denied) to a non-technical business executive?"
  }
];

// Fallback questions to ensure we always have 3 questions
export const GENERAL_QUESTIONS: MockQuestion[] = [
  {
    id: "gen-1",
    role: "General",
    type: "Behavioral",
    difficulty: "Mid",
    text: "Describe a project you worked on recently. What went well, what went wrong, and what did you learn?"
  },
  {
    id: "gen-2",
    role: "General",
    type: "Technical",
    difficulty: "Mid",
    text: "How do you keep up to date with new tools, frameworks, and industry trends?"
  },
  {
    id: "gen-3",
    role: "General",
    type: "Technical",
    difficulty: "Mid",
    text: "How do you debug a performance bottleneck or bug in an application? Walk me through your troubleshooting process."
  }
];

export function getQuestionsForSession(role: string, type: string, difficulty: string): MockQuestion[] {
  let filtered = MOCK_QUESTIONS.filter(
    (q) => q.role === role && q.type === type && q.difficulty === difficulty
  );

  // If we don't have enough specific ones, pull general or match by role or type
  if (filtered.length < 3) {
    const backupRole = MOCK_QUESTIONS.filter((q) => q.role === role);
    filtered = [...filtered, ...backupRole];
  }
  if (filtered.length < 3) {
    const backupType = MOCK_QUESTIONS.filter((q) => q.type === type);
    filtered = [...filtered, ...backupType];
  }
  
  // Unique filter
  const seenIds = new Set<string>();
  let uniqueFiltered = filtered.filter((q) => {
    if (seenIds.has(q.id)) return false;
    seenIds.add(q.id);
    return true;
  });

  // Combine with general if still less than 3
  if (uniqueFiltered.length < 3) {
    for (const gen of GENERAL_QUESTIONS) {
      if (!seenIds.has(gen.id)) {
        uniqueFiltered.push(gen);
        seenIds.add(gen.id);
      }
    }
  }

  // Limit to exactly 3 questions per session for a concise, standard 3-question interview session
  return uniqueFiltered.slice(0, 3);
}

export function addJob(job: JobPost): JobPost {
  const newJob = { ...job, id: `job-${jobIdCounter++}` };
  jobs.push(newJob);
  return newJob;
}

export function getJob(id: string): JobPost | undefined {
  return jobs.find((j) => j.id === id);
}

export function listJobs(): JobPost[] {
  return [...jobs];
}

export function deleteJob(id: string): boolean {
  const index = jobs.findIndex((j) => j.id === id);
  if (index === -1) return false;
  jobs.splice(index, 1);
  return true;
}
