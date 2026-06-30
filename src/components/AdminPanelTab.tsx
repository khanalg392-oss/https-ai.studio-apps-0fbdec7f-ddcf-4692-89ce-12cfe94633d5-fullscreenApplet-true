import React, { useState, useEffect } from "react";
import { Shield, ShieldAlert, Check, X, AlertOctagon, UserCheck, RefreshCw } from "lucide-react";

export default function AdminPanelTab() {
  const [verificationQueue, setVerificationQueue] = useState<any[]>([]);
  const [flaggedComments, setFlaggedComments] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/dashboard");
      const data = await res.json();
      setVerificationQueue(data.verificationQueue);
      setFlaggedComments(data.flaggedComments);
      setLogs(data.logs);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyAction = async (id: string, action: "approve" | "reject") => {
    try {
      const res = await fetch("/api/admin/verify-creator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action })
      });
      const data = await res.json();
      if (data.success) {
        setVerificationQueue(data.queue);
        // Append log
        const newLog = {
          id: "l_" + Math.random(),
          action: action === "approve" ? "Creator Approved" : "Creator Rejected",
          target: `Verification ID: ${id}`,
          moderator: "Admin Moderator",
          time: "Just now"
        };
        setLogs(prev => [newLog, ...prev]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex-1 bg-slate-950 p-4 md:p-8 flex flex-col gap-6 max-w-6xl mx-auto pb-24 md:pb-8 animate-fadeIn">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex justify-between items-center">
        <div>
          <span className="text-[10px] bg-red-500/15 text-rose-400 border border-red-550/25 px-2.5 py-1 rounded-full uppercase font-bold tracking-wider">
            Staff Access
          </span>
          <h2 className="text-xl font-display font-black text-white mt-2.5 flex items-center gap-1.5">
            <Shield className="w-5.5 h-5.5 text-rose-500" /> NepLive+ Staff Dashboard
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Back-office operations: moderate flagged chats, review withdrawal compliance, and authorize blue ticks.
          </p>
        </div>

        <button
          onClick={fetchAdminData}
          disabled={isLoading}
          className="p-2.5 bg-slate-800 border border-slate-700 rounded-xl text-slate-300 hover:text-white cursor-pointer disabled:opacity-40"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Verification Approvals Queue */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <h3 className="text-xs font-black text-white uppercase tracking-wider pb-3 border-b border-slate-800 flex items-center gap-1.5">
            <UserCheck className="w-4.5 h-4.5 text-rose-500" /> Creator Badge Verification Requests
          </h3>

          <div className="space-y-3 max-h-[250px] overflow-y-auto">
            {verificationQueue.map((v) => (
              <div key={v.id} className="bg-slate-950 p-3.5 rounded-xl border border-slate-800/60 flex justify-between items-center text-xs">
                <div className="space-y-1 max-w-[70%]">
                  <div className="flex items-center gap-1.5">
                    <span className="font-extrabold text-slate-200">@{v.username}</span>
                    <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded uppercase ${
                      v.status === "Approved" ? "bg-emerald-500/10 text-emerald-400" :
                      v.status === "Rejected" ? "bg-rose-500/10 text-rose-400" : "bg-yellow-500/10 text-yellow-400"
                    }`}>
                      {v.status}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400">
                    Host: <span className="text-slate-200 font-medium">{v.fullName}</span> • Followers: {v.followers ? v.followers.toLocaleString() : "0"}
                  </p>
                  {v.channelName && (
                    <p className="text-[10px] text-slate-400">
                      Channel: <span className="text-indigo-400 font-bold">{v.channelName}</span>
                    </p>
                  )}
                  {v.category && (
                    <p className="text-[10px] text-slate-400">
                      Category: <span className="text-purple-400 font-semibold">{v.category}</span>
                    </p>
                  )}
                  {v.documentProof && (
                    <p className="text-[10px] text-slate-400">
                      Proof Link: <a href={v.documentProof} target="_blank" rel="noreferrer" className="text-sky-400 hover:underline break-all">{v.documentProof}</a>
                    </p>
                  )}
                </div>

                {v.status === "Pending" ? (
                  <div className="flex gap-1">
                    <button
                      onClick={() => handleVerifyAction(v.id, "approve")}
                      className="p-1.5 bg-emerald-500/10 hover:bg-emerald-500 text-emerald-400 hover:text-slate-950 rounded-lg cursor-pointer transition-all"
                      title="Approve"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleVerifyAction(v.id, "reject")}
                      className="p-1.5 bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white rounded-lg cursor-pointer transition-all"
                      title="Reject"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <span className="text-[9px] uppercase font-black text-slate-500">{v.status}</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Flagged comments / Content moderation */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <h3 className="text-xs font-black text-white uppercase tracking-wider pb-3 border-b border-slate-800 flex items-center gap-1.5">
            <AlertOctagon className="w-4.5 h-4.5 text-red-500 animate-pulse" /> AI & User Flagged Contents
          </h3>

          <div className="space-y-3 max-h-[250px] overflow-y-auto">
            {flaggedComments.map((fl) => (
              <div key={fl.id} className="bg-slate-950 p-3.5 rounded-xl border border-slate-800/60 flex flex-col gap-1.5 text-xs">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-300">Author: @{fl.author}</span>
                  <span className="text-[9px] bg-red-500/10 text-rose-400 px-1.5 rounded uppercase font-bold">
                    {fl.reason}
                  </span>
                </div>
                <p className="text-slate-400 italic">"{fl.content}"</p>
                <div className="flex justify-end gap-2 border-t border-slate-900 pt-2.5">
                  <button
                    onClick={() => {
                      setFlaggedComments(prev => prev.filter(c => c.id !== fl.id));
                      alert("Content cleared safely. No policy breach detected.");
                    }}
                    className="text-[10px] text-slate-400 hover:text-white"
                  >
                    Clear Flag
                  </button>
                  <button
                    onClick={() => {
                      setFlaggedComments(prev => prev.filter(c => c.id !== fl.id));
                      alert("Post or comment has been permanently purged from NepLive+ feed.");
                    }}
                    className="text-[10px] text-red-400 hover:underline"
                  >
                    Delete Post
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Admin Action log */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
        <h3 className="text-xs font-black text-white uppercase tracking-wider pb-2 border-b border-slate-800 flex items-center gap-1.5">
          <ShieldAlert className="w-4.5 h-4.5 text-slate-400" /> Administrative Audit Records
        </h3>

        <div className="space-y-2 max-h-[200px] overflow-y-auto text-[11px] text-slate-400">
          {logs.map((lg) => (
            <div key={lg.id} className="bg-slate-950 p-2.5 rounded-xl border border-slate-800/40 flex justify-between">
              <span>**{lg.action}** on {lg.target}</span>
              <span className="text-slate-500">{lg.time} • Mod: {lg.moderator}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
