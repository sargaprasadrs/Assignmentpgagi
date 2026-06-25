"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useInterview } from "@/context/InterviewContext";
import Header from "@/components/Header";
import LandingView from "@/components/LandingView";
import ResumeUploadView from "@/components/ResumeUploadView";
import RoleSelectionView from "@/components/RoleSelectionView";
import InterviewView from "@/components/InterviewView";
import ResultsView from "@/components/ResultsView";
import CandidateDashboard from "@/components/CandidateDashboard";
import CandidateProfile from "@/components/CandidateProfile";
import JobPostings from "@/components/JobPostings";
import LoginForm from "@/components/LoginForm";
import ErrorBoundary from "@/components/ErrorBoundary";
import Toast from "@/components/Toast";

type Step = "auth" | "landing" | "upload" | "role" | "interview" | "summary" | "dashboard" | "candidateProfile" | "jobs";

export default function HomePage() {
  const { data: session, status } = useSession();
  const { resume, setResume, sessionId, setSessionId, resetSession } = useInterview();
  const [currentStep, setCurrentStep] = useState<Step>("auth");
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info"; visible: boolean }>({
    message: "",
    type: "info",
    visible: false,
  });

  useEffect(() => {
    if (status === "loading") return;

    if (!session) {
      setCurrentStep("auth");
      return;
    }

    if (sessionId) {
      setCurrentStep("interview");
    } else if (resume) {
      setCurrentStep("role");
    } else {
      setCurrentStep("landing");
    }
  }, [session, status, sessionId, resume]);

  const showToast = useCallback((message: string, type: "success" | "error" | "info") => {
    setToast({ message, type, visible: true });
  }, []);

  const handleNavigate = useCallback((step: string) => {
    setCurrentStep(step as Step);
  }, []);

  const handleStart = () => {
    setCurrentStep("upload");
  };

  const handleResumeSuccess = (extractedResume: any) => {
    setResume(extractedResume);
    showToast(`Successfully profiled resume for ${extractedResume.name}!`, "success");
    setCurrentStep("role");
  };

  const handleStartSession = (id: string) => {
    showToast("Interview session generated and initialized.", "success");
    setCurrentStep("interview");
  };

  const handleInterviewComplete = (id: string) => {
    showToast("Interview completed. Compiling your performance metrics...", "success");
    setCurrentStep("summary");
  };

  const handleRestart = () => {
    resetSession();
    setCurrentStep("landing");
    showToast("Session reset. You can now begin a fresh evaluation track.", "info");
  };

  const handleSelectCandidate = (resumeId: string) => {
    setSelectedCandidateId(resumeId);
    setCurrentStep("candidateProfile");
  };

  const handleAuthSuccess = () => {
    showToast("Welcome to TalentForge AI!", "success");
    setCurrentStep("landing");
  };

  if (status === "loading") {
    return (
      <div className="flex flex-col min-h-screen items-center justify-center bg-slate-950">
        <div className="w-10 h-10 border-2 border-teal-500/30 border-t-teal-400 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="flex flex-col min-h-screen">
        <Header onNavigate={handleNavigate} />

        <div className="flex-grow flex flex-col justify-center py-6 sm:py-12 relative z-10">
          <div className="w-full">
            {currentStep === "auth" && (
              <LoginForm onSuccess={handleAuthSuccess} />
            )}

            {currentStep === "landing" && (
              <LandingView onStart={handleStart} />
            )}

            {currentStep === "upload" && (
              <ResumeUploadView
                onSuccess={handleResumeSuccess}
                onBack={() => setCurrentStep("landing")}
              />
            )}

            {currentStep === "role" && (
              <RoleSelectionView
                onStartSession={handleStartSession}
                onBack={() => {
                  setResume(null);
                  setCurrentStep("upload");
                }}
              />
            )}

            {currentStep === "interview" && sessionId && (
              <InterviewView
                sessionId={sessionId}
                onComplete={handleInterviewComplete}
              />
            )}

            {currentStep === "summary" && sessionId && (
              <ResultsView
                sessionId={sessionId}
                onRestart={handleRestart}
              />
            )}

            {currentStep === "jobs" && (
              <JobPostings />
            )}

            {currentStep === "dashboard" && (
              <CandidateDashboard onSelectCandidate={handleSelectCandidate} />
            )}

            {currentStep === "candidateProfile" && selectedCandidateId && (
              <CandidateProfile
                resumeId={selectedCandidateId}
                onBack={() => setCurrentStep("dashboard")}
              />
            )}
          </div>
        </div>

        <Toast
          message={toast.message}
          type={toast.type}
          isVisible={toast.visible}
          onClose={() => setToast((prev) => ({ ...prev, visible: false }))}
        />
      </div>
    </ErrorBoundary>
  );
}
