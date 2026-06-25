"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { searchCandidates } from "@/services/api";
import { CandidateSearchResult } from "@/types";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  User,
  Briefcase,
  Sliders,
  X,
  Loader2,
  AlertTriangle,
  BarChart3,
} from "lucide-react";

interface CandidateDashboardProps {
  onSelectCandidate: (resumeId: string) => void;
}

export default function CandidateDashboard({ onSelectCandidate }: CandidateDashboardProps) {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["candidateSearch", debouncedQuery],
    queryFn: () => searchCandidates(debouncedQuery, 20),
    enabled: debouncedQuery.length > 0,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setDebouncedQuery(query.trim());
  };

  const handleClear = () => {
    setQuery("");
    setDebouncedQuery("");
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-2">
          Candidate Search
        </h2>
        <p className="text-slate-400 text-sm">
          Search across all parsed resumes using semantic matching and skill analysis.
        </p>
      </div>

      <form onSubmit={handleSearch} className="mb-8">
        <div className="relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by skills, role, experience... (e.g. 'React developer with TypeScript')"
            className="w-full bg-slate-900/60 border border-slate-800/80 rounded-xl py-3.5 pl-11 pr-10 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-400 focus:ring-1 focus:ring-teal-400 transition-all"
          />
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-500" />
          {query && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </form>

      {!debouncedQuery && (
        <div className="text-center py-16 text-slate-500">
          <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p className="text-sm">Enter a search query to find matching candidates.</p>
          <p className="text-xs mt-1">Semantic search uses AI to understand context and intent.</p>
        </div>
      )}

      {isLoading && (
        <div className="flex flex-col items-center justify-center py-16">
          <Loader2 className="w-8 h-8 text-teal-400 animate-spin mb-3" />
          <p className="text-sm text-slate-400">Searching candidates...</p>
        </div>
      )}

      {isError && (
        <div className="text-center py-12 bg-slate-900/50 rounded-2xl border border-slate-800/80">
          <AlertTriangle className="w-10 h-10 text-rose-500 mx-auto mb-3" />
          <p className="text-sm text-slate-300 mb-4">Search failed. Please try again.</p>
          <button
            onClick={() => refetch()}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {data && data.results.length === 0 && (
        <div className="text-center py-16 text-slate-500">
          <User className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p className="text-sm">No candidates match your search.</p>
          <p className="text-xs mt-1">Try different keywords or broader terms.</p>
        </div>
      )}

      <AnimatePresence>
        {data && data.results.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-3"
          >
            <div className="text-xs text-slate-500 font-semibold mb-2">
              Found {data.total} result{data.total !== 1 ? "s" : ""} for &ldquo;{data.query}&rdquo;
            </div>

            {data.results.map((result) => (
              <CandidateCard
                key={result.resume.id}
                result={result}
                onClick={() => onSelectCandidate(result.resume.id)}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function CandidateCard({
  result,
  onClick,
}: {
  result: CandidateSearchResult;
  onClick: () => void;
}) {
  const scorePercent = Math.round(result.combinedScore * 100);

  return (
    <motion.button
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      onClick={onClick}
      className="w-full text-left bg-slate-900/50 backdrop-blur-sm border border-slate-800/80 rounded-xl p-4 hover:border-slate-700/80 hover:bg-slate-900/70 transition-all cursor-pointer"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-500/20 to-purple-500/20 flex items-center justify-center border border-teal-500/10 text-teal-400 flex-shrink-0">
            <User className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-slate-100 truncate">
              {result.resume.name}
            </h3>
            <p className="text-xs text-slate-400 truncate">{result.resume.email}</p>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {result.resume.skills.slice(0, 6).map((skill) => (
                <span
                  key={skill}
                  className="text-[10px] bg-teal-500/10 border border-teal-500/20 text-teal-300 px-2 py-0.5 rounded"
                >
                  {skill}
                </span>
              ))}
              {result.resume.skills.length > 6 && (
                <span className="text-[10px] text-slate-500">
                  +{result.resume.skills.length - 6} more
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
          <MatchBadge label="Match" value={scorePercent} color="teal" />
          <MatchBadge
            label="Semantic"
            value={Math.round(result.similarityScore * 100)}
            color="purple"
          />
        </div>
      </div>

      {result.explanations.length > 0 && (
        <div className="mt-3 pt-3 border-t border-slate-800/60 flex flex-wrap gap-2">
          {result.explanations.map((exp, i) => (
            <span
              key={i}
              className="text-[10px] text-slate-400 bg-slate-950/60 px-2 py-1 rounded border border-slate-800/50"
            >
              {exp}
            </span>
          ))}
        </div>
      )}
    </motion.button>
  );
}

function MatchBadge({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: "teal" | "purple";
}) {
  const colorClass =
    color === "teal"
      ? "text-teal-400 bg-teal-500/10 border-teal-500/20"
      : "text-purple-400 bg-purple-500/10 border-purple-500/20";

  return (
    <div className={`flex items-center gap-1.5 px-2 py-1 rounded border text-[10px] font-semibold ${colorClass}`}>
      <Sliders className="w-3 h-3" />
      <span>{label}: {value}%</span>
    </div>
  );
}
