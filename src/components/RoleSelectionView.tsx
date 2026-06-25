"use client";

import React, { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { startSession } from "@/services/api";
import { useInterview } from "@/context/InterviewContext";
import { Briefcase, Settings2, Sliders, Play, Code, Network, Users, Brain, Shield, ChevronLeft, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

interface RoleSelectionViewProps {
  onStartSession: (sessionId: string) => void;
  onBack: () => void;
}

const ROLES = [
  {
    name: "Frontend Engineer",
    description: "Focuses on user interfaces, state management, core web vitals, dynamic rendering, and browser internals.",
    icon: Code,
    color: "text-teal-400 border-teal-500/10 bg-teal-500/5",
  },
  {
    name: "Fullstack Engineer",
    description: "Covers client-server communication, database design, asynchronous event loops, and microservices architecture.",
    icon: Network,
    color: "text-purple-400 border-purple-500/10 bg-purple-500/5",
  },
  {
    name: "Product Manager",
    description: "Focuses on product roadmaps, metrics-driven decisions, user research, product strategy, and stakeholder communication.",
    icon: Users,
    color: "text-emerald-400 border-emerald-500/10 bg-emerald-500/5",
  },
  {
    name: "Data Scientist",
    description: "Covers machine learning models, statistical distributions, predictive analysis, and system architecture parameters.",
    icon: Brain,
    color: "text-blue-400 border-blue-500/10 bg-blue-500/5",
  },
];

const INTERVIEW_TYPES = [
  { name: "Technical", desc: "Core algorithms, framework mechanics, optimization, and language syntax." },
  { name: "Behavioral", desc: "STAR format responses, conflict resolution, project timelines, and collaboration." },
  { name: "System Design", desc: "High-scale engineering, caching, latency management, load balancers, and scalability." },
];

const DIFFICULTY_LEVELS = ["Junior", "Mid", "Senior"];

export default function RoleSelectionView({ onStartSession, onBack }: RoleSelectionViewProps) {
  const {
    resume,
    role,
    setRole,
    interviewType,
    setInterviewType,
    difficulty,
    setDifficulty,
    setSessionId,
  } = useInterview();

  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const startMutation = useMutation({
    mutationFn: () =>
      startSession({
        resumeId: resume?.id,
        role,
        interviewType,
        difficulty,
      }),
    onSuccess: (data) => {
      setErrorMsg(null);
      setSessionId(data.sessionId);
      onStartSession(data.sessionId);
    },
    onError: (error) => {
      const msg =
        (error as any)?.response?.data?.error ||
        "Failed to start session. Please try again.";
      setErrorMsg(msg);
      console.error("Start session failed:", error);
    },
  });

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Step Indicator */}
      <div className="mb-8 flex items-center justify-between text-xs text-slate-500 font-semibold uppercase tracking-wider">
        <span>Step 2 of 3</span>
        <span className="text-teal-400">Parameter Configuration</span>
      </div>

      <div className="mb-8">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-2">
          Configure Your Evaluation Parameters
        </h2>
        <p className="text-slate-400 text-sm">
          Fine-tune your session role, category of evaluation, and expected seniority. This prepares your tailored questions.
        </p>
      </div>

      <div className="space-y-8">
        
        {/* Track 1: Select Role */}
        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
            <Briefcase className="w-4 h-4 text-teal-400" />
            <span>Select Your Target Role</span>
          </label>
          <div className="grid sm:grid-cols-2 gap-4">
            {ROLES.map((r) => {
              const Icon = r.icon;
              const isSelected = role === r.name;
              return (
                <button
                  key={r.name}
                  onClick={() => setRole(r.name)}
                  className={`text-left p-4 rounded-xl border transition-all flex flex-col gap-2 relative overflow-hidden backdrop-blur-sm cursor-pointer ${
                    isSelected
                      ? "border-teal-400 bg-teal-500/10 shadow-lg shadow-teal-500/5 scale-[1.01]"
                      : "border-slate-800 bg-slate-900/40 hover:bg-slate-900/60 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div className={`p-2 rounded-lg ${r.color} border`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="font-bold text-sm text-slate-100">{r.name}</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {r.description}
                  </p>
                  {isSelected && (
                    <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-teal-400" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Track 2: Select Category & Difficulty */}
        <div className="grid md:grid-cols-2 gap-8">
          
          {/* Category */}
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
              <Settings2 className="w-4 h-4 text-purple-400" />
              <span>Assessment Category</span>
            </label>
            <div className="space-y-3">
              {INTERVIEW_TYPES.map((type) => {
                const isSelected = interviewType === type.name;
                return (
                  <button
                    key={type.name}
                    onClick={() => setInterviewType(type.name)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 relative cursor-pointer ${
                      isSelected
                        ? "border-purple-400 bg-purple-500/10"
                        : "border-slate-800 bg-slate-900/40 hover:bg-slate-900/60 hover:border-slate-700"
                    }`}
                  >
                    <span className={`w-3.5 h-3.5 mt-0.5 rounded-full border flex items-center justify-center ${
                      isSelected ? "border-purple-400" : "border-slate-700"
                    }`}>
                      {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />}
                    </span>
                    <div>
                      <div className="text-xs font-bold text-slate-100">{type.name}</div>
                      <p className="text-[11px] text-slate-400 mt-0.5">{type.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Difficulty */}
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-emerald-400" />
              <span>Seniority Target Level</span>
            </label>
            <div className="flex flex-col gap-3">
              {DIFFICULTY_LEVELS.map((level) => {
                const isSelected = difficulty === level;
                return (
                  <button
                    key={level}
                    onClick={() => setDifficulty(level)}
                    className={`text-center p-3 rounded-xl border text-xs font-bold transition-all relative cursor-pointer ${
                      isSelected
                        ? "border-emerald-400 bg-emerald-500/10 text-slate-100"
                        : "border-slate-800 bg-slate-900/40 text-slate-400 hover:bg-slate-900/60 hover:text-slate-200 hover:border-slate-700"
                    }`}
                  >
                    {level === "Junior" && "Junior (0 - 2 YOE)"}
                    {level === "Mid" && "Mid-Level (2 - 5 YOE)"}
                    {level === "Senior" && "Senior Specialist (5+ YOE)"}
                    {isSelected && (
                      <span className="absolute top-1/2 -translate-y-1/2 right-3 w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    )}
                  </button>
                );
              })}

              <div className="mt-4 p-4 bg-slate-900/30 border border-slate-800/40 rounded-xl">
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  💡 <span className="font-semibold text-slate-300">Profiling Match:</span> Based on your CV profile, our system recommends the <span className="text-teal-400 font-semibold">{difficulty}</span> seniority level for maximum alignment.
                </p>
              </div>
            </div>
          </div>

        </div>

        {errorMsg && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-center gap-2 text-xs text-rose-400">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Bottom Panel with CTA */}
        <div className="border-t border-slate-800/80 pt-6 flex items-center justify-between gap-4">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to resume profiling</span>
          </button>

          <button
            onClick={() => startMutation.mutate()}
            disabled={startMutation.isPending}
            className="flex items-center gap-1.5 px-6 py-3 bg-gradient-to-r from-teal-500 to-purple-600 hover:from-teal-400 hover:to-purple-500 text-slate-950 font-bold text-sm rounded-xl shadow-lg shadow-teal-500/15 hover:shadow-purple-500/20 hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {startMutation.isPending ? (
              <>
                <Sliders className="w-4 h-4 animate-spin" />
                <span>Generating Session...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-slate-950" />
                <span>Begin Assessment</span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}
