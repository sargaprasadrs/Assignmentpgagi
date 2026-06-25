"use client";

import React from "react";
import { useSession, signOut } from "next-auth/react";
import { useInterview } from "@/context/InterviewContext";
import {
  BrainCircuit,
  RefreshCw,
  Sparkles,
  User,
  Briefcase,
  Search,
  LogOut,
} from "lucide-react";

interface HeaderProps {
  onNavigate?: (step: string) => void;
}

export default function Header({ onNavigate }: HeaderProps) {
  const { sessionId, role, difficulty, resume, resetSession } = useInterview();
  const { data: session } = useSession();

  return (
    <header className="sticky top-0 z-40 w-full bg-slate-950/80 backdrop-blur-md border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2 cursor-pointer" onClick={resetSession}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-400 to-purple-600 flex items-center justify-center shadow-lg shadow-teal-500/10">
            <BrainCircuit className="w-5 h-5 text-slate-950" />
          </div>
          <div>
            <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-teal-400 via-emerald-400 to-purple-500 bg-clip-text text-transparent">
              TalentForge AI
            </span>
            <div className="text-[10px] text-slate-400 font-medium tracking-wider uppercase -mt-1">
              Recruiter Intelligence
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex items-center gap-2">
          {session && !sessionId && onNavigate && (
            <>
              <button
                onClick={() => onNavigate("jobs")}
                className="flex items-center gap-1.5 text-xs bg-slate-900 border border-slate-800 hover:border-teal-500/40 hover:bg-teal-500/10 text-slate-400 hover:text-teal-400 px-3 py-1.5 rounded-lg transition-all cursor-pointer"
              >
                <Briefcase className="w-3.5 h-3.5" />
                <span>Jobs</span>
              </button>
              <button
                onClick={() => onNavigate("dashboard")}
                className="flex items-center gap-1.5 text-xs bg-slate-900 border border-slate-800 hover:border-teal-500/40 hover:bg-teal-500/10 text-slate-400 hover:text-teal-400 px-3 py-1.5 rounded-lg transition-all cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Candidates</span>
              </button>
            </>
          )}
        </div>

        {/* Live session pill/info + Auth */}
        <div className="flex items-center gap-4">
          {sessionId && (
            <div className="hidden md:flex items-center gap-3 bg-slate-900/80 border border-slate-800/80 px-3 py-1.5 rounded-full text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <div className="flex items-center gap-1.5 text-slate-300">
                <Briefcase className="w-3.5 h-3.5 text-teal-400" />
                <span className="font-semibold">{role}</span>
                <span className="text-slate-500">•</span>
                <span className="text-purple-400 font-medium">{difficulty}</span>
              </div>
              {resume && (
                <>
                  <span className="text-slate-700">|</span>
                  <div className="flex items-center gap-1 text-slate-400 max-w-[120px] truncate">
                    <User className="w-3.5 h-3.5" />
                    <span>{resume.name}</span>
                  </div>
                </>
              )}
            </div>
          )}

          {sessionId && (
            <button
              onClick={resetSession}
              className="flex items-center gap-1.5 text-xs bg-slate-900 border border-slate-800 hover:border-rose-500/40 hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 px-3 py-1.5 rounded-lg transition-all cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}

          {session?.user && !sessionId && (
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-400 bg-slate-900/60 border border-slate-800/60 px-3 py-1.5 rounded-lg">
                <User className="w-3.5 h-3.5 text-teal-400" />
                <span>{session.user.name || session.user.email}</span>
              </div>
              <button
                onClick={() => signOut()}
                className="flex items-center gap-1.5 text-xs bg-slate-900 border border-slate-800 hover:border-rose-500/40 hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 px-3 py-1.5 rounded-lg transition-all cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          )}

          {!session && !sessionId && (
            <div className="flex items-center gap-1 text-xs text-slate-400 bg-slate-900/60 border border-slate-800/60 px-3 py-1.5 rounded-lg">
              <Sparkles className="w-3.5 h-3.5 text-teal-400 animate-pulse" />
              <span className="hidden sm:inline">Sign in to start</span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
