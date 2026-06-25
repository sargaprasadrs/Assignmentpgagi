"use client";

import React, { useState, useEffect } from "react";
import { JobPost } from "@/types";
import { Briefcase, Building2, Calendar, Trash2, Plus, X, ChevronDown, ChevronUp, Sparkles } from "lucide-react";

export default function JobPostings() {
  const [jobs, setJobs] = useState<JobPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [description, setDescription] = useState("");
  const [titleOverride, setTitleOverride] = useState("");
  const [companyOverride, setCompanyOverride] = useState("");
  const [creating, setCreating] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/jobs");
      const data = await res.json();
      setJobs(data.jobs || []);
    } catch {
      setError("Failed to load job postings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    setCreating(true);
    setError("");
    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description: description.trim(),
          title: titleOverride.trim() || undefined,
          company: companyOverride.trim() || undefined,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to create job");
      }

      setDescription("");
      setTitleOverride("");
      setCompanyOverride("");
      setShowForm(false);
      await fetchJobs();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create job");
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/jobs/${id}`, { method: "DELETE" });
      if (res.ok) {
        setJobs((prev) => prev.filter((j) => j.id !== id));
      }
    } catch {
      setError("Failed to delete job");
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-teal-400 to-purple-500 bg-clip-text text-transparent">
            Job Postings
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage job descriptions and match candidates
          </p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="flex items-center gap-2 text-sm bg-gradient-to-r from-teal-500 to-purple-600 hover:from-teal-400 hover:to-purple-500 text-white px-4 py-2 rounded-lg transition-all cursor-pointer"
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? "Cancel" : "New Job"}
        </button>
      </div>

      {error && (
        <div className="mb-6 p-3 bg-rose-500/10 border border-rose-500/30 rounded-lg text-rose-400 text-sm">
          {error}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleCreate} className="mb-8 p-6 bg-slate-900/60 border border-slate-800 rounded-xl space-y-4">
          <h3 className="text-lg font-semibold text-slate-200">Add Job Description</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Title (optional override)</label>
              <input
                type="text"
                value={titleOverride}
                onChange={(e) => setTitleOverride(e.target.value)}
                placeholder="e.g. Senior Frontend Engineer"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-teal-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Company (optional override)</label>
              <input
                type="text"
                value={companyOverride}
                onChange={(e) => setCompanyOverride(e.target.value)}
                placeholder="e.g. Acme Corp"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-teal-500 transition-colors"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Job Description *</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Paste the full job description here..."
              rows={8}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-teal-500 transition-colors resize-vertical font-mono"
              required
            />
          </div>
          <button
            type="submit"
            disabled={creating || !description.trim()}
            className="flex items-center gap-2 text-sm bg-gradient-to-r from-teal-500 to-purple-600 hover:from-teal-400 hover:to-purple-500 text-white px-4 py-2 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {creating ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            {creating ? "Parsing..." : "Parse & Create"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-500">
          <div className="w-8 h-8 border-2 border-teal-500/30 border-t-teal-400 rounded-full animate-spin mb-3" />
          <span className="text-sm">Loading job postings...</span>
        </div>
      ) : jobs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-500">
          <Briefcase className="w-12 h-12 mb-4 text-slate-700" />
          <p className="text-lg font-medium text-slate-400">No job postings yet</p>
          <p className="text-sm mt-1">Click &quot;New Job&quot; to add your first job description</p>
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <div
              key={job.id}
              className="bg-slate-900/60 border border-slate-800 rounded-xl overflow-hidden transition-all hover:border-slate-700"
            >
              <button
                onClick={() => toggleExpand(job.id)}
                className="w-full flex items-center justify-between p-5 cursor-pointer text-left"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-teal-500/20 to-purple-600/20 flex items-center justify-center flex-shrink-0">
                    <Briefcase className="w-5 h-5 text-teal-400" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-slate-200 truncate">{job.title}</h3>
                    <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                      {job.company && (
                        <span className="flex items-center gap-1">
                          <Building2 className="w-3 h-3" />
                          {job.company}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(job.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className="hidden sm:inline text-xs bg-teal-500/10 text-teal-400 px-2 py-1 rounded-full">
                    {job.experienceLevel}
                  </span>
                  <span className="text-xs text-slate-500">{job.skills.length} skills</span>
                  {expandedId === job.id ? (
                    <ChevronUp className="w-4 h-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  )}
                </div>
              </button>

              {expandedId === job.id && (
                <div className="px-5 pb-5 border-t border-slate-800/50 pt-4 space-y-4">
                  {job.skills.length > 0 && (
                    <div>
                      <h4 className="text-xs font-medium text-slate-400 mb-2">Required Skills</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {job.skills.map((skill) => (
                          <span
                            key={skill}
                            className="text-xs bg-teal-500/10 text-teal-400 px-2 py-1 rounded-md"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {job.responsibilities.length > 0 && (
                    <div>
                      <h4 className="text-xs font-medium text-slate-400 mb-2">Key Responsibilities</h4>
                      <ul className="space-y-1">
                        {job.responsibilities.map((r, i) => (
                          <li key={i} className="text-sm text-slate-300 flex items-start gap-2">
                            <span className="text-teal-500 mt-1">•</span>
                            {r}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {job.education.length > 0 && (
                    <div>
                      <h4 className="text-xs font-medium text-slate-400 mb-1">Education Requirements</h4>
                      <p className="text-sm text-slate-300">{job.education.join(", ")}</p>
                    </div>
                  )}

                  <button
                    onClick={() => handleDelete(job.id)}
                    className="flex items-center gap-1.5 text-xs text-rose-400 hover:text-rose-300 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
