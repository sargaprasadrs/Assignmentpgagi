"use client";

import React, { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getQuestion, submitAnswer } from "@/services/api";
import { Question, AnswerResponse } from "@/types";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, MessageSquare, Send, CheckCircle2, ChevronRight, HelpCircle, Loader2, Award, BookOpen, AlertTriangle } from "lucide-react";

interface InterviewViewProps {
  sessionId: string;
  onComplete: (sessionId: string) => void;
}

export default function InterviewView({ sessionId, onComplete }: InterviewViewProps) {
  const queryClient = useQueryClient();
  const [answer, setAnswer] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [activeFeedback, setActiveFeedback] = useState<{
    feedback: string;
    score: number;
    isFinished: boolean;
    nextQuestionId: string | null;
  } | null>(null);

  // Load the current active question
  const {
    data: question,
    isLoading,
    isError,
    refetch: refetchQuestion,
  } = useQuery<Question>({
    queryKey: ["currentQuestion", sessionId],
    queryFn: () => getQuestion(sessionId),
  });

  // Stopwatch timer for the current question
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    
    // Only increment when there's no feedback overlay visible and we have a valid question
    if (question && !activeFeedback && !isLoading && !isError) {
      interval = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [question, activeFeedback, isLoading, isError]);

  // Submit Answer mutation
  const submitMutation = useMutation({
    mutationFn: (variables: { answerText: string; timeSec: number }) =>
      submitAnswer({
        sessionId,
        questionId: question!.questionId,
        answer: variables.answerText,
        responseTimeSeconds: variables.timeSec,
      }),
    onSuccess: (data) => {
      setActiveFeedback({
        feedback: data.feedback,
        score: data.score,
        isFinished: data.isFinished || data.nextQuestionId === null,
        nextQuestionId: data.nextQuestionId,
      });
    },
    onError: (err) => {
      console.error("Failed to submit answer:", err);
      alert("Error submitting answer. Please retry.");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!answer.trim() || submitMutation.isPending) return;

    submitMutation.mutate({
      answerText: answer,
      timeSec: seconds,
    });
  };

  const handleNext = () => {
    if (!activeFeedback) return;

    const finished = activeFeedback.isFinished;
    setActiveFeedback(null);
    setAnswer("");
    setSeconds(0);

    if (finished) {
      onComplete(sessionId);
    } else {
      queryClient.invalidateQueries({ queryKey: ["currentQuestion", sessionId] });
    }
  };

  // Helper formatting for timer mm:ss
  const formatTime = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 flex flex-col items-center justify-center text-center">
        <div className="relative mb-6">
          <div className="w-16 h-16 rounded-full border-4 border-teal-500/10 border-t-teal-400 animate-spin" />
        </div>
        <h3 className="text-lg font-bold text-slate-100 mb-1">Assembling Assessment Stage</h3>
        <p className="text-slate-400 text-xs">Connecting to recruitment simulator and loading environment variables...</p>
      </div>
    );
  }

  if (isError || !question) {
    return (
      <div className="max-w-md mx-auto px-4 py-12 text-center bg-slate-900/50 rounded-2xl border border-slate-800/80 my-8">
        <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
        <h3 className="text-lg font-bold text-slate-100 mb-2">Failed to load question</h3>
        <p className="text-sm text-slate-400 mb-6">We encountered an API connectivity error while fetching the assessment details.</p>
        <button
          onClick={() => refetchQuestion()}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
        >
          Try Reconnecting
        </button>
      </div>
    );
  }

  const wordCount = answer.trim() === "" ? 0 : answer.trim().split(/\s+/).length;
  const progressPercentage = ((question.index - 1) / question.total) * 100;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Live progress header */}
      <div className="mb-6">
        <div className="flex items-center justify-between text-xs font-bold text-slate-400 mb-2 uppercase tracking-widest">
          <span>Assessment in Progress</span>
          <span className="text-purple-400">
            Question {question.index} of {question.total}
          </span>
        </div>
        {/* Progress bar */}
        <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800/80">
          <div
            className="bg-gradient-to-r from-teal-400 to-purple-500 h-full rounded-full transition-all duration-500"
            style={{ width: `${progressPercentage || 5}%` }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        {!activeFeedback ? (
          <motion.div
            key="question-box"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            {/* Glassmorphic Question Card */}
            <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-teal-500/10 text-teal-400 text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-bl-xl border-l border-b border-teal-500/10">
                {question.type} Track
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-500/20 to-purple-500/20 flex items-center justify-center border border-teal-500/10 text-teal-400 flex-shrink-0">
                  <HelpCircle className="w-5 h-5" />
                </div>
                <div className="flex-grow pt-1">
                  <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Interview Prompt</span>
                  <h3 className="text-lg font-bold text-slate-100 mt-0.5 leading-relaxed">
                    {question.text}
                  </h3>
                </div>
              </div>

              {/* Stats overlay inside panel */}
              <div className="mt-6 pt-4 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-500">
                <div className="flex items-center gap-1.5 font-medium">
                  <Clock className="w-4 h-4 text-purple-400 animate-pulse" />
                  <span>Elapsed response time:</span>
                  <span className="font-mono font-bold text-slate-300">{formatTime(seconds)}</span>
                </div>
                <div className="text-slate-500 font-semibold uppercase">
                  Target: STAR Response
                </div>
              </div>
            </div>

            {/* Answer Input Area */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="relative">
                <textarea
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  disabled={submitMutation.isPending}
                  placeholder="Draft your professional response here. Include direct technical references, actions taken, and metrics where applicable..."
                  className="w-full h-44 bg-slate-900/40 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-4 text-sm text-slate-100 placeholder-slate-550 focus:border-teal-400 focus:ring-1 focus:ring-teal-400 outline-none resize-none transition-all disabled:opacity-60"
                  maxLength={2500}
                />

                {/* Character/Word Counter overlay */}
                <div className="absolute bottom-3 right-4 flex items-center gap-3 text-xs text-slate-500 font-semibold">
                  <span>{wordCount} words</span>
                  <span>|</span>
                  <span>{answer.length}/2500 chars</span>
                </div>
              </div>

              {/* Professional prompt guidance */}
              <div className="p-3 bg-slate-900/30 border border-slate-800/40 rounded-xl flex items-start gap-2.5 text-xs text-slate-400 leading-relaxed">
                <BookOpen className="w-4 h-4 text-teal-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-300">Coaching Hint:</span> For behavioral or design scenarios, structure your answer chronologically: State the <span className="text-teal-400">Situation</span>, your assigned <span className="text-teal-400">Task</span>, the exact <span className="text-purple-400">Actions</span> you performed, and the final <span className="text-purple-400">Results</span>.
                </div>
              </div>

              {/* Submit CTA */}
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={!answer.trim() || submitMutation.isPending}
                  className="flex items-center gap-1.5 px-6 py-3 bg-gradient-to-r from-teal-500 to-purple-600 hover:from-teal-400 hover:to-purple-500 text-slate-950 font-bold text-sm rounded-xl shadow-lg shadow-teal-500/10 hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  {submitMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Evaluating response...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Submit Answer</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        ) : (
          <motion.div
            key="feedback-box"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            {/* Live Instant Grade Feedback */}
            <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 shadow-xl relative overflow-hidden">
              
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800/60">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-100">Response Evaluation Captured</h3>
                    <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Instant Feedback Enabled</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 px-3 py-1 rounded-full">
                  <Award className="w-4 h-4 text-teal-400" />
                  <span className="text-xs text-slate-400 font-semibold">Competency Score:</span>
                  <span className={`text-xs font-extrabold ${
                    activeFeedback.score >= 85 ? "text-teal-400" : activeFeedback.score >= 70 ? "text-purple-400" : "text-amber-400"
                  }`}>
                    {activeFeedback.score}/100
                  </span>
                </div>
              </div>

              {/* Question / Answer comparison */}
              <div className="space-y-4 mb-6">
                <div>
                  <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Prompt</span>
                  <p className="text-xs text-slate-300 italic pl-3 border-l border-slate-800">{question.text}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Your Submitted Answer</span>
                  <p className="text-xs text-slate-300 font-medium pl-3 border-l-2 border-purple-500 max-h-24 overflow-y-auto leading-relaxed">{answer}</p>
                </div>
              </div>

              {/* Detailed AI feedback summary */}
              <div className="bg-slate-950/60 border border-slate-800/65 rounded-xl p-4">
                <span className="text-[10px] text-teal-400 font-bold uppercase tracking-widest flex items-center gap-1.5 mb-2">
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>AI Recruiter Assessment</span>
                </span>
                <p className="text-xs text-slate-300 leading-relaxed font-normal">
                  {activeFeedback.feedback}
                </p>
              </div>

            </div>

            {/* Next Action */}
            <div className="flex justify-end">
              <button
                onClick={handleNext}
                className="flex items-center gap-1.5 px-6 py-3 bg-gradient-to-r from-teal-500 to-purple-600 hover:from-teal-400 hover:to-purple-500 text-slate-950 font-bold text-sm rounded-xl shadow-lg shadow-teal-500/10 hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer"
              >
                <span>{activeFeedback.isFinished ? "View Complete Assessment Report" : "Proceed to Next Question"}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
