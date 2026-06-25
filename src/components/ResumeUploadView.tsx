"use client";

import React, { useState, useRef, DragEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { uploadResume } from "@/services/api";
import { Resume } from "@/types";
import { Upload, FileText, CheckCircle2, AlertCircle, RefreshCw, Loader2, User, Mail, Cpu, Calendar } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface ResumeUploadViewProps {
  onSuccess: (resume: Resume) => void;
  onBack: () => void;
}

export default function ResumeUploadView({ onSuccess, onBack }: ResumeUploadViewProps) {
  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [extractedData, setExtractedData] = useState<Resume | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadMutation = useMutation({
    mutationFn: (uploadFile: File) => uploadResume(uploadFile),
    onSuccess: (data) => {
      setExtractedData(data);
      setErrorMsg(null);
    },
    onError: (err: any) => {
      const msg = err.response?.data?.error || "Failed to process resume. Please try again.";
      setErrorMsg(msg);
    }
  });

  const handleDrag = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = (selectedFile: File) => {
    const extension = selectedFile.name.split(".").pop()?.toLowerCase();
    const validExtensions = ["pdf", "docx", "doc", "txt"];
    
    if (!extension || !validExtensions.includes(extension)) {
      setErrorMsg("Supported formats are PDF, DOCX, or TXT files only.");
      setFile(null);
      return;
    }

    setErrorMsg(null);
    setFile(selectedFile);
    uploadMutation.mutate(selectedFile);
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  const handleReset = () => {
    setFile(null);
    setExtractedData(null);
    setErrorMsg(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      
      {/* Step Indicator */}
      <div className="mb-8 flex items-center justify-between text-xs text-slate-500 font-semibold uppercase tracking-wider">
        <span>Step 1 of 3</span>
        <span className="text-teal-400">Resume Profiling</span>
      </div>

      <div className="text-center mb-8">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-2">
          Upload Your CV / Resume
        </h2>
        <p className="text-slate-400 text-sm max-w-md mx-auto">
          Our parser extracts candidate competencies, profile details, and skill sets to align with targeted interview questions.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {!extractedData && !uploadMutation.isPending && (
          <motion.div
            key="dropzone"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            {/* Drag & Drop Box */}
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={handleBrowseClick}
              className={`relative border-2 border-dashed rounded-2xl p-10 flex flex-col items-center justify-center transition-all cursor-pointer backdrop-blur-md ${
                dragActive
                  ? "border-teal-400 bg-teal-500/10 scale-[1.01]"
                  : "border-slate-800 hover:border-slate-700 bg-slate-900/40 hover:bg-slate-900/60"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept=".pdf,.docx,.doc,.txt"
                onChange={handleChange}
              />

              <div className="w-14 h-14 rounded-xl bg-slate-850 flex items-center justify-center border border-slate-850 text-slate-400 mb-4 group-hover:text-teal-400 transition-colors">
                <Upload className="w-7 h-7" />
              </div>

              <h3 className="text-base font-bold text-slate-100 mb-1">
                Drag and drop your file here, or <span className="text-teal-400 hover:underline">browse</span>
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                Supports PDF, DOCX, and TXT (Max 5MB)
              </p>

              <div className="text-xs text-slate-400 bg-slate-950/60 px-3 py-1.5 rounded-lg border border-slate-800">
                ⚡ Recruiter Tip: A standard detailed CV improves matching!
              </div>
            </div>

            {errorMsg && (
              <div className="mt-4 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-center gap-2 text-xs text-rose-400">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="mt-8 flex justify-between items-center">
              <button
                onClick={onBack}
                className="text-slate-400 hover:text-slate-200 text-sm transition-colors cursor-pointer"
              >
                Back to home
              </button>
              
              <button
                onClick={() => {
                  // Direct bypass with default template candidate
                  onSuccess({
                    id: "res_guest",
                    name: "Alex Morgan",
                    email: "alex.morgan@example.com",
                    skills: ["TypeScript", "Next.js", "TailwindCSS", "PostgreSQL", "Node.js", "System Design"],
                    experience: [
                      "Full Stack Software Engineer at InnovateTech (2022 - Present)",
                      "Frontend Engineer at PixelsGroup (2020 - 2022)"
                    ],
                    filename: "alex_morgan_cv.pdf"
                  });
                }}
                className="text-xs text-slate-500 hover:text-teal-400 transition-colors cursor-pointer"
              >
                Bypass upload with mock resume →
              </button>
            </div>
          </motion.div>
        )}

        {/* Loading/Parsing Scanner state */}
        {uploadMutation.isPending && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-10 flex flex-col items-center justify-center text-center shadow-xl"
          >
            <div className="relative mb-6">
              <div className="w-16 h-16 rounded-2xl bg-teal-500/10 flex items-center justify-center border border-teal-500/20 text-teal-400 animate-pulse">
                <Cpu className="w-8 h-8 animate-spin" />
              </div>
              <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-teal-400 animate-ping" />
            </div>

            <h3 className="text-lg font-bold text-slate-100 mb-1">
              Extracting Competencies
            </h3>
            <p className="text-slate-400 text-xs mb-6 max-w-xs">
              Analyzing file structure, compiling work history, and running talent alignment index...
            </p>

            {/* Simulated progress scanner */}
            <div className="w-48 bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-800">
              <div className="bg-gradient-to-r from-teal-400 to-purple-500 h-full w-[65%] rounded-full animate-[shimmer_1.5s_infinite] origin-left" />
            </div>
          </motion.div>
        )}

        {/* Extracted Profile Preview Confirmation Screen */}
        {extractedData && (
          <motion.div
            key="confirmation"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 shadow-xl relative overflow-hidden">
              {/* Highlight ribbon */}
              <div className="absolute top-0 right-0 bg-emerald-500/20 text-emerald-400 text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-bl-xl border-l border-b border-emerald-500/10 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                <span>Extracted Successfully</span>
              </div>

              <h3 className="text-lg font-bold text-slate-100 mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-teal-400" />
                <span>Extracted Candidate Profile</span>
              </h3>

              <div className="grid md:grid-cols-2 gap-6">
                
                {/* Left side: Basic Info */}
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center text-slate-400">
                      <User className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Candidate Name</div>
                      <div className="text-sm font-bold text-slate-200">{extractedData.name}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center text-slate-400">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Email Address</div>
                      <div className="text-sm font-medium text-slate-300">{extractedData.email}</div>
                    </div>
                  </div>

                  <div>
                    <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider mb-2">Identified Core Skills</div>
                    <div className="flex flex-wrap gap-1.5">
                      {extractedData.skills.map((skill, idx) => (
                        <span
                          key={idx}
                          className="text-xs bg-teal-500/10 border border-teal-500/20 text-teal-300 px-2.5 py-1 rounded-md"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right side: Experience Timeline */}
                <div>
                  <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider mb-2 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-purple-400" />
                    <span>Experience History</span>
                  </div>
                  <div className="space-y-2 border-l border-slate-800 pl-4 py-1">
                    {extractedData.experience.map((exp, idx) => (
                      <div key={idx} className="relative">
                        <span className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-purple-500 border-2 border-slate-900" />
                        <p className="text-xs text-slate-300 font-medium leading-relaxed">
                          {exp}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-between items-center gap-4">
              <button
                onClick={handleReset}
                className="flex items-center gap-1.5 px-4 py-2.5 bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-800 rounded-xl text-xs text-slate-400 hover:text-slate-200 transition-all cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Re-upload Different CV</span>
              </button>

              <button
                onClick={() => onSuccess(extractedData)}
                className="flex items-center gap-1.5 px-6 py-2.5 bg-gradient-to-r from-teal-500 to-purple-600 hover:from-teal-400 hover:to-purple-500 text-slate-950 font-bold text-sm rounded-xl shadow-lg shadow-teal-500/10 transition-all cursor-pointer"
              >
                <span>Confirm Profile & Next</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
