import React, { useState, useEffect } from "react";
import {
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  Sparkles,
  Volume2,
  VolumeX,
  Plus,
  ArrowBigUpDash,
  Globe2,
  AlertTriangle,
  Upload,
  CheckCircle2,
  Check
} from "lucide-react";
import { Video, UserProfile } from "../types";
import VerifiedBadge, { isUserVerified } from "./VerifiedBadge";

interface VideoFeedProps {
  userProfile: UserProfile | null;
  onCoinsUpdate: (newBalance: number) => void;
}

export default function VideoFeed({ userProfile, onCoinsUpdate }: VideoFeedProps) {
  const [videos, setVideos] = useState<Video[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [muted, setMuted] = useState(true);
  const [commentText, setCommentText] = useState("");
  const [isTranslating, setIsTranslating] = useState<Record<string, boolean>>({});
  const [translatedComments, setTranslatedComments] = useState<Record<string, string>>({});

  // Creator uploading simulation state
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [promptValue, setPromptValue] = useState("");
  const [categoryValue, setCategoryValue] = useState("Culture");
  const [aiCaption, setAiCaption] = useState("");
  const [isGeneratingCaption, setIsGeneratingCaption] = useState(false);
  const [isPosting, setIsPosting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const activeVideo = videos[currentIndex];

  useEffect(() => {
    fetchVideos();
  }, []);

  const fetchVideos = async () => {
    try {
      const res = await fetch("/api/videos");
      const data = await res.json();
      setVideos(data);
    } catch (err) {
      console.error("Error loading videos", err);
    }
  };

  const handleLike = async (videoId: string) => {
    try {
      const res = await fetch("/api/videos/like", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoId })
      });
      const data = await res.json();
      if (data.success) {
        setVideos(prev => prev.map(v => v.id === videoId ? data.video : v));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText || !activeVideo) return;

    try {
      const res = await fetch("/api/videos/comment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoId: activeVideo.id, text: commentText })
      });
      const data = await res.json();
      if (data.success) {
        setVideos(prev => prev.map(v => v.id === activeVideo.id ? data.video : v));
        setCommentText("");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleTranslateComment = async (commentId: string, originalText: string) => {
    if (translatedComments[commentId]) {
      // Toggle off if already translated
      const updated = { ...translatedComments };
      delete updated[commentId];
      setTranslatedComments(updated);
      return;
    }

    setIsTranslating(prev => ({ ...prev, [commentId]: true }));
    try {
      // Translate primarily to English if it contains Nepali, or vice versa
      const targetLang = originalText.match(/[a-zA-Z]/) ? "Nepali" : "English";
      const res = await fetch("/api/ai/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: originalText, targetLanguage: targetLang })
      });
      const data = await res.json();
      if (data.translatedText) {
        setTranslatedComments(prev => ({ ...prev, [commentId]: data.translatedText }));
      }
    } catch (err) {
      console.error("Translation failed", err);
    } finally {
      setIsTranslating(prev => ({ ...prev, [commentId]: false }));
    }
  };

  const handleGenerateAiCaption = async () => {
    if (!promptValue) return;
    setIsGeneratingCaption(true);
    try {
      const res = await fetch("/api/ai/generate-caption", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: promptValue, category: categoryValue })
      });
      const data = await res.json();
      if (data.caption) {
        setAiCaption(data.caption);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingCaption(false);
    }
  };

  const handleCreateMockVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiCaption) return;
    setIsPosting(true);

    setTimeout(() => {
      // Create new video listing locally/simulated
      const newVideo: Video = {
        id: "vid_" + Math.random(),
        author: userProfile?.username || "nepali_creator",
        authorName: userProfile?.fullName || "Aayush Shrestha",
        authorAvatar: userProfile?.profilePhoto || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100",
        isVerified: true,
        videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-girl-dancing-in-front-of-wall-with-drawings-34241-large.mp4", // loop dancer
        caption: aiCaption,
        category: categoryValue,
        likes: 12,
        likedByMe: false,
        comments: [],
        shares: 0,
        savedByMe: false,
        views: 45,
        hashtags: categoryValue.toLowerCase().split(" ")
      };

      setVideos(prev => [newVideo, ...prev]);
      setCurrentIndex(0);
      setIsPosting(false);
      setSuccessMessage("Video uploaded successfully to NepLive+!");
      setTimeout(() => {
        setSuccessMessage("");
        setShowUploadModal(false);
        setPromptValue("");
        setAiCaption("");
      }, 1500);
    }, 1500);
  };

  const handleNextVideo = () => {
    if (currentIndex < videos.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setCurrentIndex(0); // loop back
    }
  };

  const handlePrevVideo = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  if (videos.length === 0) {
    return (
      <div className="flex-1 bg-slate-950 flex flex-col items-center justify-center p-6 text-slate-400">
        <div className="w-12 h-12 border-4 border-nepal-red border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-sm font-semibold uppercase tracking-wider">Loading NepLive+ Infinite Video Feed...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-slate-950 p-4 md:p-8 flex flex-col lg:flex-row gap-6 max-w-6xl mx-auto pb-24 md:pb-8">
      {/* Video section */}
      <div className="flex-1 flex flex-col items-center justify-center">
        {/* Top controls: Category & Upload */}
        <div className="w-full max-w-[420px] flex justify-between items-center mb-4">
          <div className="flex gap-2">
            <span className="text-xs bg-slate-900 border border-slate-800 text-slate-300 px-3 py-1.5 rounded-full font-bold uppercase tracking-wider">
              {activeVideo.category}
            </span>
            <span className="text-xs bg-nepal-red/10 text-rose-400 border border-nepal-red/20 px-3 py-1.5 rounded-full font-bold uppercase tracking-wider">
              HD Feed
            </span>
          </div>

          <button
            onClick={() => setShowUploadModal(true)}
            className="bg-gradient-to-r from-nepal-red to-rose-600 hover:to-rose-700 text-white text-xs font-bold py-1.5 px-3 rounded-xl flex items-center gap-1.5 shadow-md shadow-rose-950/20 active:scale-95 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Upload
          </button>
        </div>

        {/* Video Player Device wrapper */}
        <div className="relative w-full max-w-[420px] aspect-[9/16] bg-black rounded-3xl overflow-hidden shadow-2xl border border-slate-800 flex items-center justify-center">
          <video
            src={activeVideo.videoUrl}
            className="w-full h-full object-cover"
            loop
            autoPlay
            playsInline
            muted={muted}
            key={activeVideo.id}
          />

          {/* Controls overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/70 pointer-events-none" />

          {/* Sound toggle button */}
          <button
            onClick={() => setMuted(!muted)}
            className="absolute top-4 right-4 p-2 bg-slate-900/60 hover:bg-slate-900 border border-white/10 text-white rounded-full transition-all cursor-pointer z-10"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {/* Swipe arrows */}
          <div className="absolute left-4 top-1/2 -translate-y-1/2 flex flex-col gap-3 z-10">
            <button
              onClick={handlePrevVideo}
              disabled={currentIndex === 0}
              className="p-2 bg-slate-900/60 hover:bg-slate-900 disabled:opacity-30 border border-white/10 text-white rounded-full cursor-pointer transition-all"
              title="Previous video"
            >
              <ArrowBigUpDash className="w-4 h-4 rotate-180" />
            </button>
            <button
              onClick={handleNextVideo}
              className="p-2 bg-slate-900/60 hover:bg-slate-900 border border-white/10 text-white rounded-full cursor-pointer transition-all"
              title="Next video"
            >
              <ArrowBigUpDash className="w-4 h-4" />
            </button>
          </div>

          {/* Information block at bottom-left */}
          <div className="absolute bottom-4 left-4 right-16 z-10 text-white text-xs space-y-2">
            <div className="flex items-center gap-2">
              <img
                src={activeVideo.authorAvatar}
                alt={activeVideo.authorName}
                className="w-8 h-8 rounded-full border border-white/30 object-cover"
              />
              <div>
                <div className="flex items-center gap-1 font-bold">
                  <span>@{activeVideo.author}</span>
                  {isUserVerified(activeVideo.author, userProfile) && <VerifiedBadge size="xs" />}
                </div>
                <p className="text-[10px] text-slate-300 font-medium">{activeVideo.authorName}</p>
              </div>
            </div>

            <p className="line-clamp-3 text-slate-100 font-medium">
              {activeVideo.caption}
            </p>
          </div>

          {/* Actions panel on bottom-right overlay */}
          <div className="absolute bottom-4 right-3 z-10 flex flex-col gap-4 items-center">
            <button
              onClick={() => handleLike(activeVideo.id)}
              className="flex flex-col items-center gap-1 group cursor-pointer"
            >
              <div className={`p-2.5 rounded-full transition-all ${
                activeVideo.likedByMe
                  ? "bg-nepal-red text-white"
                  : "bg-slate-900/60 group-hover:bg-slate-900 text-slate-200"
              }`}>
                <Heart className={`w-4 h-4 ${activeVideo.likedByMe ? "fill-current" : ""}`} />
              </div>
              <span className="text-[10px] text-white font-black">{activeVideo.likes}</span>
            </button>

            <div className="flex flex-col items-center gap-1">
              <div className="p-2.5 bg-slate-900/60 text-slate-200 rounded-full">
                <MessageCircle className="w-4 h-4" />
              </div>
              <span className="text-[10px] text-white font-black">{activeVideo.comments.length}</span>
            </div>

            <button
              onClick={() => alert(`Link copied securely for video share. Route: /videos/${activeVideo.id}`)}
              className="flex flex-col items-center gap-1 group cursor-pointer"
            >
              <div className="p-2.5 bg-slate-900/60 group-hover:bg-slate-900 text-slate-200 rounded-full transition-all">
                <Share2 className="w-4 h-4" />
              </div>
              <span className="text-[10px] text-white font-black">{activeVideo.shares}</span>
            </button>

            <div className="p-2.5 bg-slate-900/60 text-slate-200 rounded-full cursor-not-allowed">
              <Bookmark className="w-4 h-4" />
            </div>
          </div>
        </div>
      </div>

      {/* Side Interactions Drawer */}
      <div className="w-full lg:w-[380px] bg-slate-900 border border-slate-800 rounded-3xl p-5 flex flex-col h-[520px] lg:h-auto">
        <div className="border-b border-slate-800 pb-3 mb-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Feed Discussion</h3>
          <p className="text-[11px] text-slate-400 mt-0.5">Translate comments dynamically using Google AI</p>
        </div>

        {/* Comments scrolling view */}
        <div className="flex-1 overflow-y-auto space-y-3.5 pr-1 text-xs">
          {activeVideo.comments.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-500 text-center p-4">
              <MessageCircle className="w-8 h-8 text-slate-700 mb-1" />
              <p>No comments yet on this stream.</p>
              <p className="text-[10px] mt-0.5">Be the first to share your thoughts!</p>
            </div>
          ) : (
            activeVideo.comments.map((comment) => (
              <div key={comment.id} className="bg-slate-950 p-3 rounded-xl border border-slate-800/40 relative group">
                <div className="flex justify-between items-start">
                  <span className="font-bold text-slate-300 flex items-center gap-1">
                    @{comment.user}
                    {isUserVerified(comment.user, userProfile) && <VerifiedBadge size="xs" />}
                  </span>
                  <span className="text-[10px] text-slate-500">{comment.time}</span>
                </div>

                <p className="text-slate-200 mt-1 leading-relaxed">
                  {translatedComments[comment.id] || comment.text}
                </p>

                {/* Translate action row */}
                <div className="mt-2 flex items-center gap-2">
                  <button
                    onClick={() => handleTranslateComment(comment.id, comment.text)}
                    disabled={isTranslating[comment.id]}
                    className="text-[10px] text-rose-400 hover:text-rose-300 flex items-center gap-1 cursor-pointer font-semibold disabled:opacity-50"
                  >
                    <Globe2 className="w-3 h-3 text-rose-500 shrink-0" />
                    {isTranslating[comment.id] ? "AI Translating..." : translatedComments[comment.id] ? "Show Original" : "AI Translate"}
                  </button>
                  {translatedComments[comment.id] && (
                    <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider">
                      Translated by Gemini
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Post Comment Input */}
        <form onSubmit={handleCommentSubmit} className="mt-4 pt-4 border-t border-slate-800 flex gap-2">
          <input
            type="text"
            required
            placeholder="Add to the conversation..."
            className="flex-1 bg-slate-950 border border-slate-800 focus:outline-none focus:border-nepal-red rounded-xl px-3.5 py-2 text-xs text-white"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
          />
          <button
            type="submit"
            className="bg-nepal-red hover:bg-rose-700 text-white font-bold px-4 rounded-xl text-xs transition-all active:scale-95 cursor-pointer"
          >
            Send
          </button>
        </form>
      </div>

      {/* Upload Video & AI Caption Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-4 border-b border-slate-800 mb-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-gold-accent" /> Write HD Video Upload
                </h3>
                <p className="text-[11px] text-slate-400">Craft original video metadata using server-side Gemini AI</p>
              </div>
              <button
                onClick={() => setShowUploadModal(false)}
                className="text-slate-400 hover:text-white text-xs font-bold border border-slate-800 hover:border-slate-700 px-2 py-1 rounded"
              >
                Close
              </button>
            </div>

            {successMessage ? (
              <div className="bg-emerald-950/40 border border-emerald-800 text-emerald-300 p-6 rounded-2xl text-center space-y-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                <h4 className="font-bold">Excellent Choice!</h4>
                <p className="text-xs">{successMessage}</p>
              </div>
            ) : (
              <form onSubmit={handleCreateMockVideo} className="space-y-4">
                <div className="bg-slate-950 border border-slate-800/60 p-4 rounded-2xl space-y-3">
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Drag & Drop Video Loop File
                  </label>
                  <div className="border border-dashed border-slate-800 rounded-xl p-6 text-center text-slate-500 hover:text-slate-400 cursor-pointer flex flex-col items-center gap-2">
                    <Upload className="w-8 h-8 text-slate-700" />
                    <span className="text-[11px] font-bold">select_video.mp4 (Simulated Dropzone)</span>
                    <span className="text-[10px] text-slate-600">Max size 250MB • HD 1080p formats supported</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wide">
                      Category
                    </label>
                    <select
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-nepal-red"
                      value={categoryValue}
                      onChange={(e) => setCategoryValue(e.target.value)}
                    >
                      <option value="Culture">Culture & Folklore</option>
                      <option value="Dance">Nepali Dance</option>
                      <option value="Adventure">Sagarmatha Adventure</option>
                      <option value="Food">Nepali MoMo & Food</option>
                      <option value="Comedy">Comedy Roast</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wide">
                      AI Generator Prompt
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Kathmandu rain momo"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-nepal-red"
                      value={promptValue}
                      onChange={(e) => setPromptValue(e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleGenerateAiCaption}
                    disabled={isGeneratingCaption || !promptValue}
                    className="flex-1 bg-gradient-to-r from-amber-500 to-yellow-600 hover:to-yellow-700 text-slate-950 font-black py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-40"
                  >
                    <Sparkles className="w-3.5 h-3.5 fill-current" />
                    {isGeneratingCaption ? "Gemini composing..." : "Compose AI Caption & Hashtags"}
                  </button>
                </div>

                {aiCaption && (
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      Final Caption Box (Editable)
                    </label>
                    <textarea
                      required
                      className="w-full h-24 bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:border-nepal-red"
                      value={aiCaption}
                      onChange={(e) => setAiCaption(e.target.value)}
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isPosting || !aiCaption}
                  className="w-full bg-gradient-to-r from-nepal-red to-rose-600 text-white font-bold py-3 rounded-xl text-xs transition-all cursor-pointer disabled:opacity-50"
                >
                  {isPosting ? "Encoding and Uploading..." : "Publish to NepLive+ Feed"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
