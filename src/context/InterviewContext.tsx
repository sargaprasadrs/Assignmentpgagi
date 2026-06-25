"use client";

import React, { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { Resume, Session } from "@/types";

interface InterviewContextType {
  resume: Resume | null;
  setResume: (resume: Resume | null) => void;
  sessionId: string | null;
  setSessionId: (id: string | null) => void;
  role: string;
  setRole: (role: string) => void;
  interviewType: string;
  setInterviewType: (type: string) => void;
  difficulty: string;
  setDifficulty: (difficulty: string) => void;
  resetSession: () => void;
}

const InterviewContext = createContext<InterviewContextType | undefined>(undefined);

export const InterviewProvider = ({ children }: { children: ReactNode }) => {
  const [resume, setResume] = useState<Resume | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [role, setRole] = useState<string>("Frontend Engineer");
  const [interviewType, setInterviewType] = useState<string>("Technical");
  const [difficulty, setDifficulty] = useState<string>("Mid");

  // Load state from localStorage on mount (for persistent user flow)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedResume = localStorage.getItem("ai_int_resume");
      const storedSessionId = localStorage.getItem("ai_int_session_id");
      const storedRole = localStorage.getItem("ai_int_role");
      const storedType = localStorage.getItem("ai_int_type");
      const storedDiff = localStorage.getItem("ai_int_diff");

      if (storedResume) setResume(JSON.parse(storedResume));
      if (storedSessionId) setSessionId(storedSessionId);
      if (storedRole) setRole(storedRole);
      if (storedType) setInterviewType(storedType);
      if (storedDiff) setDifficulty(storedDiff);
    }
  }, []);

  const handleSetResume = (r: Resume | null) => {
    setResume(r);
    if (typeof window !== "undefined") {
      if (r) {
        localStorage.setItem("ai_int_resume", JSON.stringify(r));
      } else {
        localStorage.removeItem("ai_int_resume");
      }
    }
  };

  const handleSetSessionId = (id: string | null) => {
    setSessionId(id);
    if (typeof window !== "undefined") {
      if (id) {
        localStorage.setItem("ai_int_session_id", id);
      } else {
        localStorage.removeItem("ai_int_session_id");
      }
    }
  };

  const handleSetRole = (r: string) => {
    setRole(r);
    if (typeof window !== "undefined") {
      localStorage.setItem("ai_int_role", r);
    }
  };

  const handleSetType = (t: string) => {
    setInterviewType(t);
    if (typeof window !== "undefined") {
      localStorage.setItem("ai_int_type", t);
    }
  };

  const handleSetDiff = (d: string) => {
    setDifficulty(d);
    if (typeof window !== "undefined") {
      localStorage.setItem("ai_int_diff", d);
    }
  };

  const resetSession = () => {
    setResume(null);
    setSessionId(null);
    setRole("Frontend Engineer");
    setInterviewType("Technical");
    setDifficulty("Mid");
    if (typeof window !== "undefined") {
      localStorage.removeItem("ai_int_resume");
      localStorage.removeItem("ai_int_session_id");
      localStorage.removeItem("ai_int_role");
      localStorage.removeItem("ai_int_type");
      localStorage.removeItem("ai_int_diff");
    }
  };

  return (
    <InterviewContext.Provider
      value={{
        resume,
        setResume: handleSetResume,
        sessionId,
        setSessionId: handleSetSessionId,
        role,
        setRole: handleSetRole,
        interviewType,
        setInterviewType: handleSetType,
        difficulty,
        setDifficulty: handleSetDiff,
        resetSession,
      }}
    >
      {children}
    </InterviewContext.Provider>
  );
};

export const useInterview = () => {
  const context = useContext(InterviewContext);
  if (!context) {
    throw new Error("useInterview must be used within an InterviewProvider");
  }
  return context;
};
