"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { searchCandidates } from "@/services/api";
import { Resume } from "@/types";
import { motion } from "framer-motion";
import { ArrowLeft, User, Mail, Calendar, Award, Sliders, Loader2, AlertTriangle } from "lucide-react";

interface CandidateProfileProps {
  resumeId: string;
  searchQuery?: string;
  onBack: () => void;
}

export default function CandidateProfile({
  resumeId,
  searchQuery,
  onBack,
}: CandidateProfileProps) {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["candidateSearch", searchQuery || ""],
    queryFn: () => searchCandidates(searchQuery || resumeId, 50),
    enabled: !!searchQuery,
  });

  const matchResult = data?.results.find((r) => r.resume.id === resumeId);
  const resume: Resume | null = matchResult?.resume ?? null;

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 flex flex-col items-center">
        <Loader2 className="w-8 h-8 text-teal-400 animate-spin mb-3" />
        <p className="text-sm text-slate-400">Loading candidate profile...</p>
      </div>
    );
  }

  if (isError || !resume) {
    return (
      <div className="max-w-md mx-auto px-4 py-12 text-center bg-slate-900/50 rounded-2xl border border-slate-800/80 my-8">
        <AlertTriangle className="w-10 h-10 text-rose-500 mx-auto mb-3" />
        <h3 className="text-sm font-bold text-slate-100 mb-2">Candidate not found</h3>
        <p className="text-xs text-slate-400 mb-4">Could not load candidate profile.</p>
        <button
          onClick={onBack}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
        >
          Back to search
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to search</span>
      </button>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-tr from-teal-500/20 to-purple-500/20 flex items-center justify-center border border-teal-500/10 text-teal-400">
              <User className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-white">{resume.name}</h2>
              <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-0.5">
                <Mail className="w-3.5 h-3.5" />
                <span>{resume.email}</span>
              </div>
            </div>
          </div>

          {matchResult && (
            <div className="grid grid-cols-3 gap-3 mb-6">
              <MetricCard
                label="Match Score"
                value={`${Math.round(matchResult.combinedScore * 100)}%`}
                color="teal"
              />
              <MetricCard
                label="Semantic"
                value={`${Math.round(matchResult.similarityScore * 100)}%`}
                color="purple"
              />
              <MetricCard
                label="Skill Overlap"
                value={`${Math.round(matchResult.skillOverlap * 100)}%`}
                color="emerald"
              />
            </div>
          )}

          {matchResult?.explanations && matchResult.explanations.length > 0 && (
            <div className="mb-6 p-3 bg-slate-950/60 border border-slate-800/60 rounded-xl">
              <span className="text-[10px] text-teal-400 font-bold uppercase tracking-wider block mb-2">
                Match Analysis
              </span>
              <ul className="space-y-1.5">
                {matchResult.explanations.map((exp, i) => (
                  <li key={i} className="text-xs text-slate-300 flex items-start gap-2">
                    <span className="text-teal-400 mt-0.5">•</span>
                    {exp}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mb-6">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
              Skills
            </h3>
            <div className="flex flex-wrap gap-2">
              {resume.skills.map((skill) => (
                <span
                  key={skill}
                  className="text-xs bg-teal-500/10 border border-teal-500/20 text-teal-300 px-2.5 py-1 rounded-md"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-purple-400" />
              <span>Experience</span>
            </h3>
            <div className="space-y-3 border-l border-slate-800 pl-4">
              {resume.experience.map((exp, i) => (
                <div key={i} className="relative">
                  <span className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-purple-500 border-2 border-slate-900" />
                  <p className="text-xs text-slate-300 font-medium leading-relaxed">
                    {exp}
                  </p>
                </div>
              ))}
              {resume.experience.length === 0 && (
                <p className="text-xs text-slate-500 italic">No experience entries found.</p>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function MetricCard({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: "teal" | "purple" | "emerald";
}) {
  const borderMap = {
    teal: "border-teal-500/20 bg-teal-500/5",
    purple: "border-purple-500/20 bg-purple-500/5",
    emerald: "border-emerald-500/20 bg-emerald-500/5",
  };
  const textMap = {
    teal: "text-teal-400",
    purple: "text-purple-400",
    emerald: "text-emerald-400",
  };

  return (
    <div className={`p-3 rounded-xl border ${borderMap[color]} text-center`}>
      <div className={`text-lg font-extrabold ${textMap[color]}`}>{value}</div>
      <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider mt-0.5">
        {label}
      </div>
    </div>
  );
}
