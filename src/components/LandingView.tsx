"use client";

import React from "react";
import { Brain, FileText, Settings, Trophy, Shield, ArrowRight, Zap, Star, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";

interface LandingViewProps {
  onStart: () => void;
}

export default function LandingView({ onStart }: LandingViewProps) {
  return (
    <div className="max-w-5xl mx-auto px-4 py-12 md:py-20 flex flex-col items-center">
      
      {/* Hero Badge */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="inline-flex items-center gap-2 px-3 py-1 bg-slate-900 border border-slate-800 rounded-full text-xs font-semibold text-teal-400 mb-6 backdrop-blur-md shadow-lg"
      >
        <Zap className="w-3.5 h-3.5 fill-teal-400" />
        <span>Next-Generation Recruiter Assessment Suite v2.0</span>
      </motion.div>

      {/* Hero Headline */}
      <motion.h1
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="text-center text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white mb-6 leading-tight max-w-4xl"
      >
        Elevate Your Interview Game with{" "}
        <span className="bg-gradient-to-r from-teal-400 via-emerald-400 to-purple-500 bg-clip-text text-transparent">
          Recruiter-Grade AI
        </span>
      </motion.h1>

      {/* Hero Description */}
      <motion.p
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="text-center text-lg text-slate-400 max-w-2xl mb-10 leading-relaxed"
      >
        Upload your resume, select your targeted technical role, and participate in an automated interactive interview. Receive instant feedback and an executive score card mapped directly to core industry competencies.
      </motion.p>

      {/* CTA Button */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="mb-16"
      >
        <button
          onClick={onStart}
          className="group relative flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-teal-500 to-purple-600 hover:from-teal-400 hover:to-purple-500 text-slate-950 font-bold text-lg rounded-2xl shadow-2xl shadow-teal-500/20 hover:shadow-purple-500/30 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 cursor-pointer"
        >
          <span>Get Started Now</span>
          <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </button>
      </motion.div>

      {/* Recruiter Stats Section */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.4 }}
        className="w-full grid grid-cols-2 md:grid-cols-4 gap-4 p-6 bg-slate-900/40 backdrop-blur-md rounded-2xl border border-slate-800/80 mb-16 text-center shadow-inner"
      >
        <div>
          <div className="text-3xl font-extrabold text-teal-400">94.2%</div>
          <div className="text-xs text-slate-500 font-semibold uppercase tracking-wider mt-1">Acceptance Rate</div>
        </div>
        <div className="border-l border-slate-800/80">
          <div className="text-3xl font-extrabold text-purple-400">3,400+</div>
          <div className="text-xs text-slate-500 font-semibold uppercase tracking-wider mt-1">Interviews Sim</div>
        </div>
        <div className="border-l border-slate-800/80">
          <div className="text-3xl font-extrabold text-teal-400">1.8s</div>
          <div className="text-xs text-slate-500 font-semibold uppercase tracking-wider mt-1">Response Time</div>
        </div>
        <div className="border-l border-slate-800/80">
          <div className="text-3xl font-extrabold text-purple-400">4 Core</div>
          <div className="text-xs text-slate-500 font-semibold uppercase tracking-wider mt-1">Role Trackers</div>
        </div>
      </motion.div>

      {/* Feature Grids */}
      <div className="w-full grid md:grid-cols-3 gap-6">
        
        {/* Card 1 */}
        <motion.div
          whileHover={{ y: -5 }}
          className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 shadow-xl transition-all"
        >
          <div className="w-12 h-12 rounded-xl bg-teal-500/10 flex items-center justify-center border border-teal-500/20 text-teal-400 mb-4">
            <FileText className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-100 mb-2">Resume Extraction</h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            Upload PDF, DOCX, or TXT documents. Our parser automatically identifies candidates&apos; technical stack, expertise, and level.
          </p>
        </motion.div>

        {/* Card 2 */}
        <motion.div
          whileHover={{ y: -5 }}
          className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 shadow-xl transition-all"
        >
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center border border-purple-500/20 text-purple-400 mb-4">
            <Settings className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-100 mb-2">Adaptive Evaluation</h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            Select standard tracks like Technical, behavioral, or complex System Design. Adjust seniority targets from Junior to Senior.
          </p>
        </motion.div>

        {/* Card 3 */}
        <motion.div
          whileHover={{ y: -5 }}
          className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 shadow-xl transition-all"
        >
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 text-emerald-400 mb-4">
            <Trophy className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-100 mb-2">Instant Scorecards</h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            Receive modular, detailed report cards containing strengths, growth areas, recommendations, and timing assessments per reply.
          </p>
        </motion.div>
      </div>

      {/* Safety & Compliance Badge */}
      <div className="mt-16 flex items-center gap-2 px-4 py-2 bg-slate-900/30 border border-slate-800/50 rounded-xl text-slate-500 text-xs">
        <ShieldCheck className="w-4 h-4 text-emerald-500" />
        <span>Enterprise Data Protection: We process resumes securely. AI models do not persist personal identity data.</span>
      </div>

    </div>
  );
}
