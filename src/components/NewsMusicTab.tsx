import React, { useState, useEffect } from "react";
import {
  Newspaper,
  Music,
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Volume2,
  Tv,
  Radio,
  Clock,
  ExternalLink,
  Flame
} from "lucide-react";
import { NewsArticle, MusicTrack } from "../types";

export default function NewsMusicTab() {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [tracks, setTracks] = useState<MusicTrack[]>([]);
  const [activeCategory, setActiveCategory] = useState("All");

  // Streaming audio player state
  const [currentTrackId, setCurrentTrackId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(30); // percentage

  const activeTrack = tracks.find((t) => t.id === currentTrackId);

  useEffect(() => {
    fetchNews();
    fetchMusic();
  }, []);

  // Simulate progress bar movement if playing
  useEffect(() => {
    let interval: any = null;
    if (isPlaying) {
      interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) return 0;
          return prev + 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  const fetchNews = async () => {
    try {
      const res = await fetch("/api/news");
      const data = await res.json();
      setArticles(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchMusic = async () => {
    try {
      const res = await fetch("/api/music");
      const data = await res.json();
      setTracks(data);
      if (data.length > 0 && !currentTrackId) {
        setCurrentTrackId(data[0].id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handlePlayToggle = () => {
    setIsPlaying(!isPlaying);
  };

  const handleTrackSelect = (id: string) => {
    setCurrentTrackId(id);
    setIsPlaying(true);
    setProgress(0);
  };

  const categories = ["All", "Business", "Sports", "Entertainment"];

  const filteredArticles = activeCategory === "All"
    ? articles
    : articles.filter((a) => a.category === activeCategory);

  return (
    <div className="flex-1 bg-slate-950 p-4 md:p-8 flex flex-col lg:flex-row gap-6 max-w-6xl mx-auto pb-24 md:pb-8">
      {/* News Portal Section (Left Column) */}
      <div className="flex-1 space-y-6">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
          <h2 className="text-lg font-display font-extrabold text-white flex items-center gap-2">
            <Newspaper className="w-5 h-5 text-rose-500" /> NepLive+ Khabar (Newsfeed)
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Stay updated with verified political, business, sporting, and lifestyle news from major Nepali outlets.
          </p>
        </div>

        {/* Categories Bar */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`text-xs font-semibold py-1.5 px-3.5 rounded-full shrink-0 transition-all cursor-pointer ${
                activeCategory === cat
                  ? "bg-nepal-red text-white"
                  : "bg-slate-900 text-slate-400 border border-slate-800 hover:text-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* News Items list */}
        <div className="space-y-4">
          {filteredArticles.map((article) => (
            <div
              key={article.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row gap-4 hover:border-slate-700 transition-all"
            >
              <div className="w-full md:w-32 aspect-video md:aspect-square bg-slate-950 rounded-xl overflow-hidden shrink-0 relative">
                <img src={article.image} alt={article.title} className="w-full h-full object-cover" />
                <span className="absolute top-1 left-1 bg-slate-950 border border-slate-800 text-[8px] font-black text-slate-300 px-1.5 py-0.5 rounded uppercase tracking-wider">
                  {article.category}
                </span>
              </div>

              <div className="flex-1 space-y-2 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                    <span className="font-bold text-slate-400">{article.source}</span>
                    <span>•</span>
                    <span>{article.time}</span>
                  </div>
                  <h4 className="text-xs font-bold text-white leading-snug mt-1">
                    {article.title}
                  </h4>
                  <p className="text-[11px] text-slate-400 line-clamp-2 mt-1">
                    {article.summary}
                  </p>
                </div>

                <button
                  onClick={() => alert(`Simulating anchor redirect to full article published on ${article.source}.`)}
                  className="text-[10px] text-rose-400 hover:text-rose-300 font-bold flex items-center gap-1 hover:underline text-left cursor-pointer"
                >
                  Read full article <ExternalLink className="w-3 h-3 shrink-0" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Music Streaming & Live Audio Player Widget (Right Column) */}
      <div className="w-full lg:w-[380px] shrink-0 space-y-6">
        {/* Dynamic visualizer & Audio controls widget */}
        {activeTrack && (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4 shadow-xl">
            <h3 className="text-xs font-black text-white uppercase tracking-wider pb-3 border-b border-slate-800 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Music className="w-4 h-4 text-rose-500" /> Active Audio Tuner
              </span>
              <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">
                {isPlaying ? "Streaming" : "Paused"}
              </span>
            </h3>

            {/* Disk Cover art */}
            <div className="flex items-center gap-4 bg-slate-950 p-3 rounded-2xl border border-slate-800/60">
              <img
                src={activeTrack.cover}
                alt={activeTrack.title}
                className={`w-14 h-14 rounded-xl object-cover border border-slate-800 ${isPlaying ? "animate-spin" : ""}`}
                style={{ animationDuration: "10s" }}
              />
              <div className="min-w-0 flex-1">
                <span className="text-[9px] bg-rose-500/10 text-rose-400 px-2 py-0.2 rounded font-bold uppercase tracking-wider">
                  {activeTrack.category}
                </span>
                <h4 className="text-xs font-extrabold text-white truncate mt-1">{activeTrack.title}</h4>
                <p className="text-[10px] text-slate-400 truncate mt-0.5">{activeTrack.artist}</p>
              </div>
            </div>

            {/* Bouncing spectrum visualizer (CSS-simulated bouncing bar) */}
            {isPlaying && (
              <div className="h-6 flex items-end justify-center gap-1.5 py-1">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                  <div
                    key={i}
                    className="w-1.5 bg-gradient-to-t from-nepal-red to-rose-400 rounded-full animate-pulse"
                    style={{
                      height: `${Math.floor(Math.random() * 16) + 6}px`,
                      animationDelay: `${i * 120}ms`,
                      animationDuration: "500ms"
                    }}
                  />
                ))}
              </div>
            )}

            {/* Progress control bar */}
            <div className="space-y-1">
              <div className="h-1 bg-slate-950 rounded-full overflow-hidden">
                <div className="bg-nepal-red h-full transition-all duration-300" style={{ width: `${progress}%` }} />
              </div>
              <div className="flex justify-between items-center text-[9px] text-slate-500">
                <span>0:45</span>
                <span>{activeTrack.duration}</span>
              </div>
            </div>

            {/* Buttons row */}
            <div className="flex items-center justify-center gap-6">
              <button className="text-slate-500 hover:text-white cursor-not-allowed">
                <SkipBack className="w-4 h-4" />
              </button>
              <button
                onClick={handlePlayToggle}
                className="w-11 h-11 bg-gradient-to-tr from-nepal-red to-rose-600 hover:to-rose-700 text-white rounded-full flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer"
              >
                {isPlaying ? <Pause className="w-4.5 h-4.5 fill-current" /> : <Play className="w-4.5 h-4.5 fill-current ml-0.5" />}
              </button>
              <button className="text-slate-500 hover:text-white cursor-not-allowed">
                <SkipForward className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Audio Tracks Catalog List */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-3">
          <h3 className="text-xs font-black text-white uppercase tracking-wider pb-2 border-b border-slate-800 flex items-center gap-1.5">
            <Radio className="w-4 h-4 text-rose-500" /> Audio Library
          </h3>

          <div className="space-y-2 max-h-[250px] overflow-y-auto">
            {tracks.map((track) => (
              <div
                key={track.id}
                onClick={() => handleTrackSelect(track.id)}
                className={`p-2.5 rounded-xl flex items-center gap-3 cursor-pointer transition-all ${
                  currentTrackId === track.id
                    ? "bg-slate-950 border border-slate-800/80"
                    : "hover:bg-slate-950/40"
                }`}
              >
                <img src={track.cover} alt={track.title} className="w-9 h-9 rounded-lg object-cover" />
                <div className="min-w-0 flex-1">
                  <h4 className="text-[11px] font-bold text-slate-200 truncate">{track.title}</h4>
                  <p className="text-[10px] text-slate-500 truncate mt-0.5">{track.artist}</p>
                </div>
                <span className="text-[9px] text-slate-500 font-bold shrink-0">{track.duration}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
