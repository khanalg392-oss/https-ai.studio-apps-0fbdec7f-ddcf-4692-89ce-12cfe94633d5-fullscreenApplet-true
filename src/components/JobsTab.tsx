import React, { useState, useEffect } from "react";
import { Briefcase, MapPin, DollarSign, Calendar, Upload, CheckCircle2, FileText, ChevronRight } from "lucide-react";
import { JobListing } from "../types";

export default function JobsTab() {
  const [jobs, setJobs] = useState<JobListing[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [resumeName, setResumeName] = useState("");
  const [applyMessage, setApplyMessage] = useState("");
  const [isApplying, setIsApplying] = useState(false);
  const [applySuccess, setApplySuccess] = useState("");

  const activeJob = jobs.find((j) => j.id === selectedJobId);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await fetch("/api/jobs");
      const data = await res.json();
      setJobs(data);
      if (data.length > 0 && !selectedJobId) {
        setSelectedJobId(data[0].id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeJob) return;

    setIsApplying(true);
    setApplySuccess("");

    try {
      const res = await fetch("/api/jobs/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId: activeJob.id,
          resumeName: resumeName || "Aayush_CV_SeniorFlutter.pdf",
          message: applyMessage
        })
      });
      const data = await res.json();
      if (data.success) {
        setApplySuccess(data.message);
        setResumeName("");
        setApplyMessage("");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsApplying(false);
    }
  };

  const handleSimulateDrop = () => {
    setResumeName("CV_Aayush_Shrestha_FlutterLead.pdf");
  };

  return (
    <div className="flex-1 bg-slate-950 p-4 md:p-8 flex flex-col lg:flex-row gap-6 max-w-6xl mx-auto pb-24 md:pb-8">
      {/* Left panel: job postings */}
      <div className="flex-1 space-y-4">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
          <h2 className="text-lg font-display font-extrabold text-white flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-rose-500" /> NepLive+ Career Portal
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Discover verified tech, remote operations, and creator support roles in Nepal and abroad.
          </p>
        </div>

        <div className="space-y-3">
          {jobs.map((job) => (
            <div
              key={job.id}
              onClick={() => {
                setSelectedJobId(job.id);
                setApplySuccess("");
              }}
              className={`bg-slate-900 border p-4 rounded-2xl cursor-pointer hover:border-slate-700 transition-all flex justify-between items-start gap-4 ${
                selectedJobId === job.id ? "border-rose-500/50" : "border-slate-800"
              }`}
            >
              <div className="w-10 h-10 bg-slate-950 rounded-xl flex items-center justify-center text-xl shrink-0 border border-slate-800">
                {job.logo}
              </div>

              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-white truncate">{job.title}</h4>
                  <span className="text-[9px] bg-rose-500/10 text-rose-400 px-2 py-0.5 rounded-full font-bold">
                    {job.type}
                  </span>
                </div>
                <p className="text-[10px] font-bold text-slate-400">{job.company}</p>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-500 mt-2">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-rose-500 shrink-0" /> {job.location}
                  </span>
                  <span className="flex items-center gap-1 font-semibold text-slate-400">
                    💵 {job.salary}
                  </span>
                </div>
              </div>

              <ChevronRight className="w-4 h-4 text-slate-600 shrink-0 self-center" />
            </div>
          ))}
        </div>
      </div>

      {/* Right panel: job details & application */}
      <div className="w-full lg:w-[420px] shrink-0">
        {activeJob ? (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-5">
            <div className="pb-3 border-b border-slate-800">
              <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider">{activeJob.company}</span>
              <h3 className="text-xs font-extrabold text-white mt-0.5">{activeJob.title}</h3>
            </div>

            <p className="text-[11px] text-slate-300 leading-relaxed">
              {activeJob.description}
            </p>

            <div className="bg-slate-950 p-3.5 border border-slate-800/80 rounded-2xl text-[10px] space-y-1 text-slate-400">
              <p>⚡ **Experience Required**: {activeJob.experience}</p>
              <p>📅 **Working Hours**: standard 40 hrs / week</p>
            </div>

            {applySuccess ? (
              <div className="bg-emerald-950/40 border border-emerald-800 text-emerald-300 p-4 rounded-xl text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                <p className="text-xs font-bold">{applySuccess}</p>
              </div>
            ) : (
              <form onSubmit={handleApply} className="space-y-4">
                <div className="bg-slate-950 border border-slate-800/80 p-4 rounded-2xl space-y-2">
                  <label className="block text-[10px] font-black text-slate-400 uppercase">
                    Upload Resume (Drag & Drop)
                  </label>
                  <div
                    onClick={handleSimulateDrop}
                    className="border border-dashed border-slate-800 rounded-xl p-4 text-center cursor-pointer hover:border-slate-700 hover:bg-slate-900/40 text-slate-500"
                  >
                    <Upload className="w-6 h-6 text-slate-700 mx-auto mb-1" />
                    {resumeName ? (
                      <span className="text-[10px] text-emerald-400 font-bold flex items-center justify-center gap-1">
                        <FileText className="w-3.5 h-3.5 shrink-0" /> {resumeName}
                      </span>
                    ) : (
                      <>
                        <span className="text-[10px] font-bold text-slate-400">Click to load simulated CV</span>
                        <p className="text-[9px] text-slate-600 mt-0.5">PDF or Word formats supported</p>
                      </>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-300 mb-1.5 uppercase">
                    Why are you a good fit for this role?
                  </label>
                  <textarea
                    required
                    placeholder="Provide a brief cover note..."
                    className="w-full h-16 bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none"
                    value={applyMessage}
                    onChange={(e) => setApplyMessage(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isApplying || !resumeName}
                  className="w-full bg-gradient-to-r from-nepal-red to-rose-600 text-white font-extrabold py-3 rounded-xl text-xs transition-all cursor-pointer disabled:opacity-40"
                >
                  {isApplying ? "Encrypting Application..." : "Submit Application & Book Interview"}
                </button>
              </form>
            )}
          </div>
        ) : (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 text-center text-slate-500">
            <Briefcase className="w-12 h-12 text-slate-800 mx-auto mb-2" />
            <p className="text-xs">Select a position to view qualifications.</p>
          </div>
        )}
      </div>
    </div>
  );
}
