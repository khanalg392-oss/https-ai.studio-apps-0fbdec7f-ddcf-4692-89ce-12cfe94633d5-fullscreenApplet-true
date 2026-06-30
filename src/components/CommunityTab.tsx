import React, { useState, useEffect } from "react";
import { Users, Vote, Heart, MessageSquare, Plus, CheckCircle, BarChart2, Flame } from "lucide-react";
import { CommunityPost, UserProfile } from "../types";
import VerifiedBadge, { isUserVerified } from "./VerifiedBadge";

interface CommunityTabProps {
  userProfile: UserProfile | null;
}

export default function CommunityTab({ userProfile }: CommunityTabProps) {
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [activeGroup, setActiveGroup] = useState("All Groups");
  const [newPostContent, setNewPostContent] = useState("");
  const [selectedGroup, setSelectedGroup] = useState("IT Professionals Nepal 🇳🇵");
  const [pollQuestion, setPollQuestion] = useState("");
  const [pollOptionsText, setPollOptionsText] = useState(""); // comma separated options
  const [showCreatePost, setShowCreatePost] = useState(false);

  const groups = [
    "All Groups",
    "IT Professionals Nepal 🇳🇵",
    "Nepali Culture & Festivals",
    "Travel & Trekking",
    "Global Creators Lounge"
  ];

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const res = await fetch("/api/communities");
      const data = await res.json();
      setPosts(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleVote = async (postId: string, optionIndex: number) => {
    try {
      const res = await fetch("/api/communities/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId, optionIndex })
      });
      const data = await res.json();
      if (data.success) {
        setPosts((prev) => prev.map((p) => (p.id === postId ? data.post : p)));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostContent) return;

    let pollOptions: string[] = [];
    if (pollQuestion && pollOptionsText) {
      pollOptions = pollOptionsText.split(",").map((o) => o.trim()).filter(Boolean);
    }

    try {
      const res = await fetch("/api/communities/post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          group: selectedGroup,
          content: newPostContent,
          pollQuestion: pollQuestion || undefined,
          pollOptions: pollOptions.length > 0 ? pollOptions : undefined
        })
      });
      const data = await res.json();
      if (data.success) {
        setPosts((prev) => [data.post, ...prev]);
        setNewPostContent("");
        setPollQuestion("");
        setPollOptionsText("");
        setShowCreatePost(false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredPosts = activeGroup === "All Groups"
    ? posts
    : posts.filter((p) => p.group === activeGroup);

  return (
    <div className="flex-1 bg-slate-950 p-4 md:p-8 flex flex-col lg:flex-row gap-6 max-w-6xl mx-auto pb-24 md:pb-8">
      {/* Sidebar: Groups selection */}
      <div className="w-full lg:w-64 shrink-0 bg-slate-900 border border-slate-800 rounded-3xl p-4 h-fit">
        <h3 className="text-xs font-black text-white uppercase tracking-wider mb-4 flex items-center gap-1.5">
          <Users className="w-4 h-4 text-rose-500" /> Groups & Clubs
        </h3>
        <div className="flex flex-row lg:flex-col gap-2 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0">
          {groups.map((g) => (
            <button
              key={g}
              onClick={() => setActiveGroup(g)}
              className={`text-xs font-semibold py-2 px-3 rounded-xl text-left shrink-0 transition-all cursor-pointer ${
                activeGroup === g
                  ? "bg-nepal-red/10 text-rose-400 border-l-4 border-nepal-red"
                  : "text-slate-400 hover:bg-slate-950/40 hover:text-white"
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* Main post feeds */}
      <div className="flex-1 space-y-6">
        {/* Toggle create post section */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 flex justify-between items-center">
          <div>
            <h4 className="text-xs font-bold text-white">Share what's on your mind...</h4>
            <p className="text-[10px] text-slate-400">Host polls, list local meetups, or ask career questions.</p>
          </div>
          <button
            onClick={() => setShowCreatePost(!showCreatePost)}
            className="bg-gradient-to-r from-nepal-red to-rose-600 hover:to-rose-700 text-white font-extrabold text-xs py-2 px-4 rounded-xl flex items-center gap-1.5 transition-all shadow-md active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Create Discussion
          </button>
        </div>

        {/* Create Post Form */}
        {showCreatePost && (
          <form onSubmit={handleCreatePost} className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4 animate-fadeIn">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5">Select Target Circle</label>
              <select
                className="w-full bg-slate-950 border border-slate-800 text-xs text-slate-300 rounded-xl p-3 focus:outline-none focus:border-nepal-red"
                value={selectedGroup}
                onChange={(e) => setSelectedGroup(e.target.value)}
              >
                {groups.slice(1).map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5">Content Description</label>
              <textarea
                required
                placeholder="What is happening in the global Nepali community today?"
                className="w-full bg-slate-950 border border-slate-800 text-xs text-slate-200 rounded-xl p-3 h-24 focus:outline-none focus:border-nepal-red"
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
              />
            </div>

            {/* Embed Poll optional fields */}
            <div className="bg-slate-950 p-4 border border-slate-800 rounded-2xl space-y-3">
              <h4 className="text-[10px] font-black text-rose-400 uppercase tracking-widest flex items-center gap-1.5">
                <Vote className="w-4 h-4 text-rose-500" /> Embed Optional Vote Poll
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Poll Question (e.g. Favorite food?)"
                  className="w-full bg-slate-900 border border-slate-800 text-xs text-slate-200 rounded-xl p-2.5 focus:outline-none"
                  value={pollQuestion}
                  onChange={(e) => setPollQuestion(e.target.value)}
                />
                <input
                  type="text"
                  placeholder="Choices, comma separated (e.g. MoMo, Sel Roti)"
                  className="w-full bg-slate-900 border border-slate-800 text-xs text-slate-200 rounded-xl p-2.5 focus:outline-none"
                  value={pollOptionsText}
                  onChange={(e) => setPollOptionsText(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-nepal-red to-rose-600 text-white font-extrabold py-3 rounded-xl text-xs transition-all cursor-pointer"
            >
              Publish to Community
            </button>
          </form>
        )}

        {/* Post Lists */}
        <div className="space-y-4">
          {filteredPosts.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center text-slate-500">
              <Users className="w-10 h-10 text-slate-700 mx-auto mb-2" />
              <p className="text-xs font-bold">No active discussions in this circle.</p>
            </div>
          ) : (
            filteredPosts.map((post) => (
              <div key={post.id} className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
                {/* Header row */}
                <div className="flex gap-3 items-center">
                  <img src={post.avatar} alt={post.author} className="w-10 h-10 rounded-full border border-slate-800 object-cover" />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-white flex items-center gap-1">
                        {post.author}
                        {(post.isVerified || isUserVerified(post.author, userProfile)) && <VerifiedBadge size="xs" />}
                      </span>
                      <span className="text-[10px] bg-rose-500/10 text-rose-400 px-2 py-0.5 rounded-full font-bold">
                        {post.group}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-500">{post.time}</span>
                  </div>
                </div>

                <p className="text-xs text-slate-200 leading-relaxed">
                  {post.content}
                </p>

                {/* Poll render */}
                {post.poll && (
                  <div className="bg-slate-950 border border-slate-800/80 p-4 rounded-2xl space-y-3">
                    <h5 className="text-xs font-extrabold text-slate-300 flex items-center gap-1.5">
                      <BarChart2 className="w-4.5 h-4.5 text-gold-accent" /> {post.poll.question}
                    </h5>
                    <div className="space-y-2">
                      {post.poll.options.map((opt, idx) => {
                        const totalVotes = post.poll?.options.reduce((sum, o) => sum + o.votes, 0) || 1;
                        const pct = Math.floor((opt.votes / totalVotes) * 100);
                        const isVoted = post.poll?.userVoted === idx;

                        return (
                          <button
                            key={idx}
                            onClick={() => handleVote(post.id, idx)}
                            className={`w-full text-left relative overflow-hidden bg-slate-900 border p-3 rounded-xl flex justify-between items-center text-xs transition-all ${
                              isVoted
                                ? "border-rose-500/50 text-rose-400"
                                : "border-slate-800/60 text-slate-300 hover:border-slate-700"
                            }`}
                          >
                            {/* Vote background bar */}
                            <div
                              className="absolute left-0 top-0 bottom-0 bg-rose-500/10 transition-all duration-300"
                              style={{ width: `${pct}%` }}
                            />

                            <span className="relative font-semibold flex items-center gap-1.5">
                              {isVoted && <span className="text-rose-500">✓</span>} {opt.text}
                            </span>
                            <span className="relative font-bold text-[10px]">
                              {opt.votes} votes ({pct}%)
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Footer buttons info */}
                <div className="border-t border-slate-800/60 pt-3 flex gap-4 text-slate-400 text-[11px]">
                  <span className="flex items-center gap-1.5 hover:text-white transition-all cursor-pointer">
                    <Heart className="w-4 h-4 text-rose-500" /> {post.likes} Likes
                  </span>
                  <span className="flex items-center gap-1.5 hover:text-white transition-all cursor-pointer">
                    <MessageSquare className="w-4 h-4 text-sky-400" /> {post.commentsCount} Comments
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
