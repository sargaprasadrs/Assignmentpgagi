"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getSummary } from "@/services/api";
import { SessionSummary } from "@/types";
import { motion, AnimatePresence } from "framer-motion";
import {
  Award,
  Trophy,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  Clock,
  RotateCcw,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Briefcase,
  Sliders,
  TrendingUp,
  BookOpen,
  XCircle,
  Copy,
  Printer
} from "lucide-react";

interface ResultsViewProps {
  sessionId: string;
  onRestart: () => void;
}

export default function ResultsView({ sessionId, onRestart }: ResultsViewProps) {
  const [copied, setCopied] = useState(false);
  const [expandedQuestionId, setExpandedQuestionId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"strengths" | "weaknesses" | "recommendations">("strengths");

  // Load the comprehensive summary
  const {
    data: summary,
    isLoading,
    isError,
    refetch,
  } = useQuery<SessionSummary>({
    queryKey: ["sessionSummary", sessionId],
    queryFn: () => getSummary(sessionId),
  });

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 flex flex-col items-center justify-center text-center">
        <div className="relative mb-6">
          <div className="w-16 h-16 rounded-full border-4 border-purple-500/10 border-t-purple-400 animate-spin" />
        </div>
        <h3 className="text-lg font-bold text-slate-100 mb-1">Generating Recruiter Scorecard</h3>
        <p className="text-slate-400 text-xs">Compiling performance analytics, averaging score indices, and preparing coaching reports...</p>
      </div>
    );
  }

  if (isError || !summary) {
    return (
      <div className="max-w-md mx-auto px-4 py-12 text-center bg-slate-900/50 rounded-2xl border border-slate-800/80 my-8">
        <XCircle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
        <h3 className="text-lg font-bold text-slate-100 mb-2">Evaluation compilation failed</h3>
        <p className="text-sm text-slate-400 mb-6">We encountered a secure data access error while compiling your performance report.</p>
        <button
          onClick={() => refetch()}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
        >
          Retry Compilation
        </button>
      </div>
    );
  }

  // Determine status rating
  let ratingLabel = "Needs Practice";
  let ratingColor = "text-amber-400 border-amber-400/20 bg-amber-400/5";
  let ratingDescription = "Candidate demonstrated foundational concepts but lacks depth, structure, or technical references.";

  if (summary.overallScore >= 85) {
    ratingLabel = "Outstanding / Proficient";
    ratingColor = "text-teal-400 border-teal-400/20 bg-teal-500/5";
    ratingDescription = "Exceptional performance. Strong technical articulation, concise architecture framing, and detailed metric focus.";
  } else if (summary.overallScore >= 70) {
    ratingLabel = "Solid Professional";
    ratingColor = "text-purple-400 border-purple-400/20 bg-purple-500/5";
    ratingDescription = "Competent answers. Covers the primary criteria but could benefit from deeper production examples.";
  }

  // Calculate average response duration
  const totalDuration = summary.answers.reduce((sum, item) => sum + item.responseTimeSeconds, 0);
  const avgDuration = summary.answers.length > 0 ? Math.round(totalDuration / summary.answers.length) : 0;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 print:p-0">
      
      {/* Action Header for scorecard options */}
      <div className="mb-6 flex items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest">
          <span>Assessment Concluded</span>
          <span className="text-emerald-400">•</span>
          <span>Archived Report</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyLink}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-lg text-xs text-slate-300 transition-all cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>{copied ? "Copied!" : "Copy Report Link"}</span>
          </button>
          
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-lg text-xs text-slate-300 transition-all cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* Main Scorecard Overview */}
      <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 md:p-8 shadow-2xl relative overflow-hidden mb-8 print:border-slate-300 print:bg-white print:text-black">
        <div className="absolute top-0 right-0 bg-gradient-to-l from-purple-500/10 to-transparent w-full h-full pointer-events-none print:hidden" />
        
        <div className="grid md:grid-cols-12 gap-8 items-center relative">
          
          {/* Dial Graphic */}
          <div className="md:col-span-4 flex flex-col items-center justify-center">
            <div className="relative w-40 h-40 flex items-center justify-center">
              {/* Outer ring */}
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="80"
                  cy="80"
                  r="70"
                  className="stroke-slate-800"
                  strokeWidth="8"
                  fill="transparent"
                />
                <circle
                  cx="80"
                  cy="80"
                  r="70"
                  className={`${
                    summary.overallScore >= 85 ? "stroke-teal-400" : summary.overallScore >= 70 ? "stroke-purple-500" : "stroke-amber-400"
                  } transition-all duration-1000 ease-out`}
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray={440}
                  strokeDashoffset={440 - (440 * summary.overallScore) / 100}
                  strokeLinecap="round"
                />
              </svg>

              {/* Score text inside */}
              <div className="absolute flex flex-col items-center justify-center text-center">
                <span className="text-4xl font-extrabold text-white tracking-tight">{summary.overallScore}</span>
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">Index Rating</span>
              </div>
            </div>
          </div>

          {/* Recruiter Evaluation Details */}
          <div className="md:col-span-8 space-y-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="text-xs bg-slate-800 border border-slate-700 text-slate-300 px-2.5 py-1 rounded-md font-semibold">
                  {summary.role}
                </span>
                <span className="text-xs bg-slate-800 border border-slate-700 text-slate-300 px-2.5 py-1 rounded-md font-semibold">
                  {summary.difficulty} Level
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                Executive Assessment Scorecard
              </h2>
            </div>

            <div className={`p-4 border rounded-xl ${ratingColor}`}>
              <div className="flex items-center gap-2 font-bold text-sm mb-1">
                <Award className="w-4.5 h-4.5" />
                <span>Competency Status: {ratingLabel}</span>
              </div>
              <p className="text-xs leading-relaxed opacity-90">
                {ratingDescription}
              </p>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800/60">
                <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Average Pace</div>
                <div className="text-sm font-extrabold text-slate-300 flex items-center gap-1.5 mt-0.5">
                  <Clock className="w-4 h-4 text-teal-400" />
                  <span>{avgDuration}s per answer</span>
                </div>
              </div>

              <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800/60">
                <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Assessments Mapped</div>
                <div className="text-sm font-extrabold text-slate-300 flex items-center gap-1.5 mt-0.5">
                  <TrendingUp className="w-4 h-4 text-purple-400" />
                  <span>3 Mapped Criteria</span>
                </div>
              </div>
            </div>

          </div>

        </div>
      </div>

      {/* Tabs for Strengths, Weaknesses, and Recommendations */}
      <div className="mb-8">
        <div className="flex border-b border-slate-800/80 mb-4 gap-2">
          {(["strengths", "weaknesses", "recommendations"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-3.5 px-4 text-xs font-bold uppercase tracking-widest border-b-2 transition-all cursor-pointer ${
                activeTab === tab
                  ? "border-teal-400 text-teal-400 font-extrabold"
                  : "border-transparent text-slate-500 hover:text-slate-300"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.2 }}
            className="bg-slate-900/30 border border-slate-850 p-6 rounded-2xl backdrop-blur-md"
          >
            {activeTab === "strengths" && (
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4.5 h-4.5 text-teal-400" />
                  <span>Primary Competency Strengths</span>
                </h4>
                <ul className="space-y-2 pl-6 list-disc text-xs text-slate-300 leading-relaxed">
                  {summary.strengths.map((str, idx) => (
                    <li key={idx}>{str}</li>
                  ))}
                </ul>
              </div>
            )}

            {activeTab === "weaknesses" && (
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                  <AlertTriangle className="w-4.5 h-4.5 text-amber-500" />
                  <span>Identified Development Directions</span>
                </h4>
                <ul className="space-y-2 pl-6 list-disc text-xs text-slate-300 leading-relaxed">
                  {summary.weaknesses.map((weak, idx) => (
                    <li key={idx}>{weak}</li>
                  ))}
                </ul>
              </div>
            )}

            {activeTab === "recommendations" && (
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                  <Lightbulb className="w-4.5 h-4.5 text-purple-400" />
                  <span>Actionable Coaching Action Plan</span>
                </h4>
                <ul className="space-y-2 pl-6 list-disc text-xs text-slate-300 leading-relaxed">
                  {summary.recommendations.map((rec, idx) => (
                    <li key={idx}>{rec}</li>
                  ))}
                </ul>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Accordions for Question Breakdowns */}
      <div className="space-y-4 mb-10">
        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">
          Chronological Question Breakdown
        </h3>

        {summary.answers.map((answer, index) => {
          const isExpanded = expandedQuestionId === answer.questionId;
          return (
            <div
              key={answer.questionId}
              className="bg-slate-900/40 border border-slate-800/80 rounded-xl overflow-hidden transition-all hover:border-slate-700/80"
            >
              {/* Accordion Trigger */}
              <button
                onClick={() => setExpandedQuestionId(isExpanded ? null : answer.questionId)}
                className="w-full text-left px-5 py-4 flex items-center justify-between gap-4 cursor-pointer"
              >
                <div className="flex items-center gap-3 flex-grow">
                  <div className="w-6 h-6 rounded bg-slate-800 text-xs font-bold text-slate-300 flex items-center justify-center flex-shrink-0">
                    {index + 1}
                  </div>
                  <p className="text-xs font-bold text-slate-100 line-clamp-1 flex-grow">
                    {answer.questionText}
                  </p>
                </div>

                <div className="flex items-center gap-4 flex-shrink-0">
                  <div className="flex items-center gap-1 bg-slate-950 border border-slate-800/60 px-2 py-1 rounded text-[10px]">
                    <Clock className="w-3 h-3 text-purple-400" />
                    <span className="text-slate-400 font-semibold">{answer.responseTimeSeconds}s</span>
                  </div>

                  <div className="flex items-center gap-1 bg-slate-950 border border-slate-800/60 px-2 py-1 rounded text-[10px]">
                    <Award className="w-3 h-3 text-teal-400" />
                    <span className="text-teal-400 font-extrabold">{answer.score}/100</span>
                  </div>

                  {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                </div>
              </button>

              {/* Accordion Content */}
              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: "auto" }}
                    exit={{ height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="px-5 pb-5 pt-1 border-t border-slate-850 space-y-4 text-xs bg-slate-950/20">
                      
                      {/* Submitted Answer Text */}
                      <div>
                        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-1">
                          Your Answer Response
                        </span>
                        <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-850 text-slate-300 leading-relaxed font-mono text-[11px] whitespace-pre-line">
                          {answer.answerText}
                        </div>
                      </div>

                      {/* AI Expert Coaching Review */}
                      <div>
                        <span className="text-[10px] text-teal-400 font-bold uppercase tracking-wider block mb-1">
                          AI Expert Coaching Feedback
                        </span>
                        <p className="text-slate-300 leading-relaxed pl-3 border-l-2 border-teal-400">
                          {answer.feedback}
                        </p>
                      </div>

                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* Restart/Reset Buttons */}
      <div className="border-t border-slate-850 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 print:hidden">
        <div className="text-xs text-slate-500">
          * Standardized candidate assessments expire after 14 days.
        </div>

        <button
          onClick={onRestart}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-teal-500 to-purple-600 hover:from-teal-400 hover:to-purple-500 text-slate-950 font-extrabold text-sm rounded-xl shadow-lg shadow-teal-500/10 hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Restart Assessment Track</span>
        </button>
      </div>

    </div>
  );
}
