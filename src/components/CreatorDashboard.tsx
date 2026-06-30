import React, { useState, useEffect } from "react";
import { BarChart3, TrendingUp, Users, Clock, DollarSign, Download, Award, ShieldAlert, Shield, FileText, Send } from "lucide-react";
import VerifiedBadge, { isUserVerified } from "./VerifiedBadge";

export default function CreatorDashboard() {
  const [analytics, setAnalytics] = useState<any>(null);
  
  // Verification Form states
  const [appChannelName, setAppChannelName] = useState("");
  const [appCategory, setAppCategory] = useState("IT & Tech");
  const [appDocumentProof, setAppDocumentProof] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchCreatorData();
  }, []);

  const fetchCreatorData = async () => {
    try {
      const res = await fetch("/api/creator/analytics");
      const data = await res.json();
      setAnalytics(data);
      if (data && data.profile) {
        setAppChannelName(data.profile.fullName + " Hub");
        setAppDocumentProof("https://github.com/" + data.profile.username + "-portfolio");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleApplyVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/request-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channelName: appChannelName,
          category: appCategory,
          documentProof: appDocumentProof
        })
      });
      const data = await res.json();
      if (res.ok) {
        await fetchCreatorData();
      } else {
        alert(data.error || "Failed to submit application");
      }
    } catch (err) {
      console.error(err);
      alert("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!analytics) {
    return (
      <div className="flex-1 bg-slate-950 flex items-center justify-center text-slate-400">
        <div className="w-12 h-12 border-4 border-nepal-red border-t-transparent rounded-full animate-spin mb-4" />
      </div>
    );
  }

  const { profile, analytics: stats } = analytics;

  const handleExportCSV = () => {
    const csvRows = [
      ["Metric", "Value", "Notes"],
      ["Creator Full Name", profile.fullName, ""],
      ["Username", `@${profile.username}`, ""],
      ["Creator Badge", profile.creatorBadge, `Level ${profile.creatorLevel}`],
      ["Verified Status", profile.isVerified ? "Yes (Blue Tick Active)" : "No", ""],
      ["Follower Growth", stats.followerGrowth, "+12% vs last month"],
      ["Watch Time (Hours)", `${stats.watchTimeHrs} hrs`, "High retention rate"],
      ["Estimated Gross Earnings", `$${stats.monthlyEarnings.toFixed(2)}`, "Ad Share + Gift Conversions"],
      ["Tax Allocation (Withheld)", `$${stats.taxWithheld.toFixed(2)}`, "15% TDS compliant deduction"],
      ["Net Payout Balance", `$${(stats.monthlyEarnings - stats.taxWithheld).toFixed(2)}`, "Available for direct withdrawal"],
    ];

    const csvContent = "data:text/csv;charset=utf-8," 
      + csvRows.map(e => e.map(val => `"${String(val).replace(/"/g, '""')}"`).join(",")).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${profile.username}_june_2026_earnings_report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex-1 bg-slate-950 p-4 md:p-8 flex flex-col gap-6 max-w-6xl mx-auto pb-24 md:pb-8">
      {/* Header card */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-[10px] bg-amber-500/10 text-amber-400 px-3 py-1 rounded-full border border-amber-500/20 font-bold uppercase tracking-wider">
            ⚡ {profile.creatorBadge} Level {profile.creatorLevel}
          </span>
          <h2 className="text-xl font-display font-black text-white mt-2.5 flex items-center gap-2">
            <BarChart3 className="w-5.5 h-5.5 text-rose-500" /> NepLive+ Creator Hub
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Monitor watch streams, manage virtual gift conversions, and download compliant taxation statements.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="bg-slate-800 hover:bg-slate-750 text-slate-300 text-xs font-bold py-2 px-4 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
        >
          <Download className="w-4 h-4 text-emerald-400" /> Export June Report (CSV)
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
          <p className="text-[10px] text-slate-500 font-bold uppercase">Follower Growth</p>
          <h3 className="text-xl font-black text-white mt-1">{stats.followerGrowth}</h3>
          <span className="text-[9px] text-emerald-400 font-bold mt-2 inline-block">🚀 +12% vs last month</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
          <p className="text-[10px] text-slate-500 font-bold uppercase">Watch Time (Hours)</p>
          <h3 className="text-xl font-black text-white mt-1">{stats.watchTimeHrs} hrs</h3>
          <span className="text-[9px] text-emerald-400 font-bold mt-2 inline-block">📈 High retention rate</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
          <p className="text-[10px] text-slate-500 font-bold uppercase">Estimated Gross Earnings</p>
          <h3 className="text-xl font-black text-emerald-400 mt-1">${stats.monthlyEarnings.toFixed(2)}</h3>
          <span className="text-[9px] text-slate-500 mt-2 inline-block">Ad Share + Gift Conversions</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
          <p className="text-[10px] text-slate-500 font-bold uppercase">Tax Allocation (Withheld)</p>
          <h3 className="text-xl font-black text-rose-400 mt-1">${stats.taxWithheld.toFixed(2)}</h3>
          <span className="text-[9px] text-slate-500 mt-2 inline-block">15% Standard Payout Rule</span>
        </div>
      </div>

      {/* Charts / Visual metrics mapping */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Custom CSS charts */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 lg:col-span-2 space-y-4">
          <h3 className="text-xs font-black text-white uppercase tracking-wider pb-3 border-b border-slate-800 flex items-center gap-1.5">
            <TrendingUp className="w-4.5 h-4.5 text-rose-500" /> Monthly Watch Hours Performance
          </h3>

          <div className="h-44 flex items-end justify-between gap-3 pt-4">
            {[
              { label: "Jan", val: 35 },
              { label: "Feb", val: 50 },
              { label: "Mar", val: 45 },
              { label: "Apr", val: 75 },
              { label: "May", val: 62 },
              { label: "Jun", val: 90 }
            ].map((pt, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <div
                  className="w-full bg-gradient-to-t from-nepal-red/40 to-nepal-red rounded-t-lg relative group transition-all duration-500"
                  style={{ height: `${pt.val}%` }}
                >
                  <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-950 border border-slate-800 text-[9px] text-white p-1 rounded font-black opacity-0 group-hover:opacity-100 transition-all">
                    {pt.val * 80}h
                  </div>
                </div>
                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">{pt.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Ledger table */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col">
          <h3 className="text-xs font-black text-white uppercase tracking-wider pb-3 border-b border-slate-800 flex items-center gap-1.5">
            <Award className="w-4.5 h-4.5 text-gold-accent" /> Creator Monthly Ledger
          </h3>

          <div className="flex-1 overflow-y-auto space-y-3 mt-3 pr-1 text-[10px]">
            {stats.reports.map((rp: any, idx: number) => (
              <div key={idx} className="bg-slate-950 p-3 rounded-xl border border-slate-800/60 flex flex-col gap-1.5">
                <div className="flex justify-between items-center font-bold text-slate-200">
                  <span>Period: {rp.period}</span>
                  <span className="text-[9px] bg-emerald-500/10 text-emerald-400 px-1.5 rounded uppercase">
                    {rp.status}
                  </span>
                </div>
                <div className="flex justify-between items-center text-slate-500">
                  <span>Total Views: {rp.views.toLocaleString()}</span>
                  <span className="font-bold text-slate-300">Net: ${rp.giftEarnings + rp.adEarnings}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Profile Verification Center & Documentation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Verification Request Block */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 lg:col-span-2 space-y-4">
          <h3 className="text-xs font-black text-white uppercase tracking-wider pb-3 border-b border-slate-800 flex items-center gap-2">
            <Shield className="w-4.5 h-4.5 text-blue-500" /> Creator Verification Portal
          </h3>

          {profile.isVerified ? (
            <div className="bg-blue-950/20 border border-blue-900/40 p-5 rounded-2xl flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-blue-500/10 text-blue-400 flex items-center justify-center shrink-0">
                <VerifiedBadge size="md" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                  Your Account is Verified <VerifiedBadge size="xs" />
                </h4>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Congratulations! Your profile has been approved and granted the official **NepLive+ Blue Tick Badge**. This badge is visible globally on your profile card, comment threads, live stream channels, and community posts.
                </p>
                <div className="pt-2 text-[10px] text-blue-400 font-semibold uppercase tracking-wider">
                  Verification Status: Active & Active Premium Payout Enabled
                </div>
              </div>
            </div>
          ) : analytics.verificationRequest && analytics.verificationRequest.status === "Pending" ? (
            <div className="bg-amber-950/20 border border-amber-900/40 p-5 rounded-2xl flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0 font-bold">
                ⏳
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-white">Application Pending Review</h4>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Your request for profile verification is currently being reviewed by our administrative staff and AI moderation agents. We are evaluating your social credentials and identity proof.
                </p>
                <div className="pt-2 text-[10px] text-amber-400 font-bold uppercase tracking-wider">
                  Submitted Channel: {analytics.verificationRequest.channelName} • Category: {analytics.verificationRequest.category}
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleApplyVerification} className="space-y-4">
              {analytics.verificationRequest && analytics.verificationRequest.status === "Rejected" && (
                <div className="bg-rose-950/20 border border-rose-900/30 p-3.5 rounded-xl text-[11px] text-rose-300 font-semibold">
                  ⚠️ Your previous application was rejected. Please review our documentation and provide valid portfolio links or credential proofs.
                </div>
              )}
              
              <p className="text-[11px] text-slate-400">
                To claim your blue tick verification badge, submit your professional channel details and verified digital portfolio.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold text-slate-400">Channel / Creator Name</label>
                  <input
                    type="text"
                    required
                    className="w-full bg-slate-950 border border-slate-800 focus:outline-none focus:border-nepal-red rounded-xl px-3.5 py-2.5 text-xs text-white"
                    placeholder="e.g. Aayush's Tech Hub"
                    value={appChannelName}
                    onChange={(e) => setAppChannelName(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold text-slate-400">Content Category</label>
                  <select
                    className="w-full bg-slate-950 border border-slate-800 focus:outline-none focus:border-nepal-red rounded-xl px-3.5 py-2.5 text-xs text-white"
                    value={appCategory}
                    onChange={(e) => setAppCategory(e.target.value)}
                  >
                    <option value="IT & Tech">IT & Tech</option>
                    <option value="Entertainment & Arts">Entertainment & Arts</option>
                    <option value="Music & Audio">Music & Audio</option>
                    <option value="Culture & Travel">Culture & Travel</option>
                    <option value="Food & Culinary">Food & Culinary</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold text-slate-400">Portfolio URL or Social Proof Link</label>
                <input
                  type="url"
                  required
                  className="w-full bg-slate-950 border border-slate-800 focus:outline-none focus:border-nepal-red rounded-xl px-3.5 py-2.5 text-xs text-white"
                  placeholder="e.g. https://github.com/aayush-shrestha or LinkedIn URL"
                  value={appDocumentProof}
                  onChange={(e) => setAppDocumentProof(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold px-5 py-2.5 rounded-xl text-xs transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" /> {isSubmitting ? "Submitting Request..." : "Apply for Verification"}
              </button>
            </form>
          )}
        </div>

        {/* Verification Guidelines / Documentation */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
          <h3 className="text-xs font-black text-white uppercase tracking-wider pb-3 border-b border-slate-800 flex items-center gap-1.5">
            <FileText className="w-4.5 h-4.5 text-indigo-400" /> Verification Process Guide
          </h3>

          <div className="space-y-3.5 text-[11px] text-slate-300 leading-relaxed">
            <div>
              <h4 className="font-extrabold text-white uppercase text-[9px] tracking-wider text-rose-400">1. Verification Criteria</h4>
              <p className="mt-0.5 text-slate-400">
                To be verified, accounts must be authentic (representing a real creator or entity), unique, complete (have bio, profile image), and active.
              </p>
            </div>

            <div>
              <h4 className="font-extrabold text-white uppercase text-[9px] tracking-wider text-rose-400">2. Staff Evaluation</h4>
              <p className="mt-0.5 text-slate-400">
                Our global staff manually review submissions within 24-48 hours. Links provided are verified for real identity and professional output.
              </p>
            </div>

            <div>
              <h4 className="font-extrabold text-white uppercase text-[9px] tracking-wider text-rose-400">3. Benefits of Verification</h4>
              <p className="mt-0.5 text-slate-400">
                Verified creators are featured in search, receive higher algorithmic distribution, gain higher virtual gift payout conversion limits, and are protected from impersonation.
              </p>
            </div>

            <div className="pt-2 border-t border-slate-800">
              <p className="text-[10px] text-slate-500 italic">
                * Note: Verification can be revoked if you violate NepLive+ Terms of Service or indulge in fraudulent activity.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
