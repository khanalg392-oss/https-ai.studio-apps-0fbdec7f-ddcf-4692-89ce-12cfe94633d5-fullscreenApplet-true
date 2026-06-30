import React, { useState, useEffect, useRef } from "react";
import {
  Users,
  Radio,
  Tv,
  MessageSquare,
  Gift,
  Zap,
  Flame,
  UserPlus,
  Compass,
  Mic,
  Volume2,
  Lock,
  CompassIcon,
  X,
  Sparkles,
  Award
} from "lucide-react";
import { LiveStream, UserProfile } from "../types";
import VerifiedBadge, { isUserVerified } from "./VerifiedBadge";

interface LiveStreamAreaProps {
  userProfile: UserProfile | null;
  onCoinsUpdate: (newBalance: number) => void;
  onSwitchTab: (tab: string) => void;
}

const GIFTS_CATALOG = [
  { name: "Rose", icon: "🌹", price: 5, color: "text-rose-500", effect: "Rose Shower Combo!" },
  { name: "Himalayan Tea", icon: "☕", price: 20, color: "text-amber-500", effect: "Spiced Chai Aroma!" },
  { name: "Golden Diamond", icon: "💎", price: 100, color: "text-sky-400", effect: "Sparkling Diamond Blitz!" },
  { name: "Sagarmatha Crown", icon: "👑", price: 500, color: "text-yellow-400", effect: "Royal Golden Aureole!" },
  { name: "Everest Trophy", icon: "⛰️", price: 5000, color: "text-emerald-400", effect: "Everest Summit Peak Trophy! Magnificent 3D Sound!" },
  { name: "Himalayan Crown", icon: "🔱", price: 10000, color: "text-purple-400", effect: "Divine Himalayan Crown! Celestial Sound Effect!" }
];

export default function LiveStreamArea({
  userProfile,
  onCoinsUpdate,
  onSwitchTab
}: LiveStreamAreaProps) {
  const [liveStreams, setLiveStreams] = useState<LiveStream[]>([]);
  const [selectedStreamId, setSelectedStreamId] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState("");
  const [isGoingLive, setIsGoingLive] = useState(false);
  const [customTitle, setCustomTitle] = useState("");
  const [isAudioOnly, setIsAudioOnly] = useState(false);

  // Animation visual states
  const [showGiftAnimation, setShowGiftAnimation] = useState<{ icon: string; name: string; sender: string } | null>(null);
  const [giftCombo, setGiftCombo] = useState(1);
  const [giftingError, setGiftingError] = useState("");

  const activeStream = liveStreams.find((l) => l.id === selectedStreamId);

  // Interval reference for live simulator (adding audience comments & gifts periodically)
  const simulationInterval = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    fetchStreams();
    return () => {
      stopSimulation();
    };
  }, []);

  const fetchStreams = async () => {
    try {
      const res = await fetch("/api/live-streams");
      const data = await res.json();
      setLiveStreams(data);
    } catch (err) {
      console.error(err);
    }
  };

  const startSimulation = () => {
    stopSimulation();
    const commentBank = [
      { user: "Suprim_Regmi", text: "Proud from Sydney, Australia! 🇦🇺" },
      { user: "Lata_Shrestha", text: "Your content is pure quality brother! Keep it up." },
      { user: "Milan_Gurung", text: "Is the PK battle starting soon? Let's go!" },
      { user: "Nabin_Doha", text: "Chiya party when you come to Pokhara? ☕" },
      { user: "Himal_77", text: "Beautiful views! Truly majestic." }
    ];

    const giftBank = [
      { name: "Rose", icon: "🌹", price: 5 },
      { name: "Himalayan Tea", icon: "☕", price: 20 },
      { name: "Golden Diamond", icon: "💎", price: 100 }
    ];

    simulationInterval.current = setInterval(() => {
      setLiveStreams((prevStreams) => {
        return prevStreams.map((stream) => {
          if (stream.status !== "live") return stream;

          // Randomly trigger commenting or gifting
          const r = Math.random();
          const updatedChat = [...stream.chatMessages];

          if (r < 0.45) {
            // Audience comment
            const randomComment = commentBank[Math.floor(Math.random() * commentBank.length)];
            updatedChat.push({
              id: "msg_sim_" + Math.random(),
              user: randomComment.user,
              text: randomComment.text
            });
            if (updatedChat.length > 30) updatedChat.shift();
          } else if (r < 0.65) {
            // Random audience gift
            const randomGift = giftBank[Math.floor(Math.random() * giftBank.length)];
            const randomUser = commentBank[Math.floor(Math.random() * commentBank.length)].user;
            
            updatedChat.push({
              id: "msg_sim_gift_" + Math.random(),
              user: "System",
              text: `🌟 ${randomUser} sent ${randomGift.name} ${randomGift.icon} to host!`
            });
            if (updatedChat.length > 30) updatedChat.shift();

            // Trigger PK score boost if active
            if (stream.pkBattle?.active) {
              const currentScore = stream.pkBattle.hostScore || 1000;
              stream.pkBattle = {
                ...stream.pkBattle,
                hostScore: currentScore + (randomGift.price * 10),
                opponentScore: (stream.pkBattle.opponentScore || 1000) + Math.floor(Math.random() * 200)
              };
            }
          }

          // Random viewer count fluctuation
          const viewerChange = Math.floor(Math.random() * 11) - 5; // -5 to +5
          const newViewerCount = Math.max(12, stream.viewerCount + viewerChange);

          return {
            ...stream,
            viewerCount: newViewerCount,
            chatMessages: updatedChat
          };
        });
      });
    }, 4500);
  };

  const stopSimulation = () => {
    if (simulationInterval.current) {
      clearInterval(simulationInterval.current);
      simulationInterval.current = null;
    }
  };

  const handleSelectStream = (id: string) => {
    setSelectedStreamId(id);
    startSimulation();
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput || !selectedStreamId) return;

    try {
      const res = await fetch("/api/live-streams/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ liveId: selectedStreamId, text: chatInput })
      });
      const data = await res.json();
      if (data.success) {
        setLiveStreams((prev) => prev.map((l) => (l.id === selectedStreamId ? data.live : l)));
        setChatInput("");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendGift = async (gift: typeof GIFTS_CATALOG[0]) => {
    if (!activeStream || !userProfile) return;
    setGiftingError("");

    if (userProfile.coinBalance < gift.price) {
      setGiftingError(`Insufficient balance! This gift costs ${gift.price} coins.`);
      return;
    }

    try {
      const res = await fetch("/api/wallet/send-gift", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipient: activeStream.hostName,
          giftName: gift.name,
          coinPrice: gift.price
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        // Trigger visual flight animation
        setShowGiftAnimation({
          icon: gift.icon,
          name: gift.name,
          sender: "Me (" + userProfile.username + ")"
        });
        setGiftCombo((prev) => (prev % 5) + 1); // incremental combo

        onCoinsUpdate(data.newBalance);

        // Fetch streams to refresh comments with System logs
        await fetchStreams();

        // Clear animation after 3 seconds
        setTimeout(() => {
          setShowGiftAnimation(null);
        }, 3000);
      } else {
        setGiftingError(data.error || "Gifting failed.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleGoLive = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGoingLive(true);

    try {
      const res = await fetch("/api/live-streams/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: customTitle, isAudioOnly })
      });
      const data = await res.json();
      if (data.success) {
        setLiveStreams((prev) => [data.live, ...prev]);
        setSelectedStreamId(data.live.id);
        setCustomTitle("");
        setIsGoingLive(false);
        startSimulation();
      }
    } catch (err) {
      console.error(err);
      setIsGoingLive(false);
    }
  };

  const handleStopLive = async () => {
    if (!selectedStreamId) return;
    try {
      await fetch("/api/live-streams/stop");
      setSelectedStreamId(null);
      stopSimulation();
      fetchStreams();
    } catch (err) {
      console.error(err);
    }
  };

  // Calculate PK battle percentage
  const getPkRatio = () => {
    if (!activeStream?.pkBattle?.active) return 50;
    const scoreHost = activeStream.pkBattle.hostScore || 1000;
    const scoreOpponent = activeStream.pkBattle.opponentScore || 1000;
    const total = scoreHost + scoreOpponent;
    return Math.floor((scoreHost / total) * 100);
  };

  return (
    <div className="flex-1 bg-slate-950 p-4 md:p-8 flex flex-col xl:flex-row gap-6 max-w-7xl mx-auto pb-24 md:pb-8">
      {/* Visual gift animations overlay */}
      {showGiftAnimation && (
        <div className="fixed top-1/4 left-1/2 -translate-x-1/2 bg-slate-900/90 border-2 border-gold-accent p-4 rounded-2xl flex items-center gap-4 z-50 animate-bounce shadow-2xl glass-effect">
          <div className="text-4xl animate-spin">{showGiftAnimation.icon}</div>
          <div>
            <p className="text-xs text-slate-400 font-bold">Gift Sent Successfully!</p>
            <p className="text-xs font-black text-white">{showGiftAnimation.sender} gifted {showGiftAnimation.name}</p>
            <p className="text-xs text-yellow-400 font-extrabold">Combo multiplier x{giftCombo}🔥</p>
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col gap-6">
        {/* Stream catalog / Go Live toggles */}
        {!selectedStreamId ? (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
              <h2 className="text-lg font-display font-extrabold text-white flex items-center gap-2">
                <Radio className="w-5 h-5 text-nepal-red animate-pulse" /> One-Tap Go Live Stream
              </h2>
              <p className="text-xs text-slate-400 mt-1 mb-4">
                Launch interactive video or audio streams instantly with automatic regional routing.
              </p>

              <form onSubmit={handleGoLive} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <input
                    type="text"
                    required
                    placeholder="Describe your stream (e.g., Cooking MoMo or Singing Classics...)"
                    className="w-full bg-slate-950 border border-slate-800 focus:outline-none focus:border-nepal-red text-xs text-white p-3.5 rounded-xl"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAudioOnly(!isAudioOnly)}
                    className={`flex-1 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border cursor-pointer ${
                      isAudioOnly
                        ? "bg-amber-500/10 text-amber-400 border-amber-500/30"
                        : "bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    <Mic className="w-4 h-4" /> {isAudioOnly ? "Audio Only" : "Video Live"}
                  </button>
                  <button
                    type="submit"
                    disabled={isGoingLive}
                    className="bg-gradient-to-r from-nepal-red to-rose-600 hover:to-rose-700 text-white font-extrabold text-xs px-4 rounded-xl cursor-pointer"
                  >
                    {isGoingLive ? "Opening Stream..." : "Go Live Now"}
                  </button>
                </div>
              </form>
            </div>

            {/* Catalog Grid */}
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
                <Tv className="w-4.5 h-4.5 text-rose-500" /> Active Streams on NepLive+
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {liveStreams.map((stream) => (
                  <div
                    key={stream.id}
                    onClick={() => handleSelectStream(stream.id)}
                    className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex gap-4 hover:border-slate-700 cursor-pointer transition-all"
                  >
                    <div className="w-20 h-20 bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shrink-0 relative flex items-center justify-center">
                      <img
                        src={stream.hostAvatar}
                        alt={stream.hostName}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-1 left-1 bg-nepal-red text-[8px] font-black text-white px-1 rounded">
                        LIVE
                      </span>
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-1.5 justify-between">
                          <span className="text-[11px] font-bold text-slate-300 truncate flex items-center gap-1">
                            @{stream.host}
                            {isUserVerified(stream.host, userProfile) && <VerifiedBadge size="xs" />}
                          </span>
                          <span className="text-[10px] text-slate-400 flex items-center gap-1 shrink-0 font-medium">
                            <Users className="w-3 h-3 text-rose-400" /> {stream.viewerCount}
                          </span>
                        </div>
                        <h4 className="text-xs font-extrabold text-white mt-1 line-clamp-2">
                          {stream.title}
                        </h4>
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-slate-400 mt-2">
                        <span className="bg-slate-950 border border-slate-800/40 px-2 py-0.5 rounded-md font-bold text-slate-300 uppercase tracking-wider">
                          {stream.category}
                        </span>
                        {stream.pkBattle?.active && (
                          <span className="bg-gradient-to-r from-rose-500 to-red-600 text-[8px] font-black text-white px-1.5 py-0.5 rounded-sm uppercase tracking-wide">
                            PK BATTLE
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* Active stream layout */
          <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden flex flex-col">
            {/* Header row */}
            <div className="bg-slate-950/80 p-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={activeStream?.hostAvatar}
                  alt={activeStream?.hostName}
                  className="w-10 h-10 rounded-full border-2 border-nepal-red object-cover"
                />
                <div>
                  <h3 className="text-xs font-black text-white flex items-center gap-1">
                    {activeStream?.hostName}
                    {isUserVerified(activeStream?.host, userProfile) && <VerifiedBadge size="xs" />}
                    <span className="text-[10px] bg-sky-500/10 text-sky-400 px-1 rounded">Host</span>
                  </h3>
                  <p className="text-[10px] text-slate-400 truncate max-w-[200px] md:max-w-md">
                    {activeStream?.title}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs text-rose-400 font-bold flex items-center gap-1 bg-rose-950/20 px-2.5 py-1 rounded-full border border-rose-900/30">
                  <span className="w-2 h-2 bg-red-500 rounded-full animate-ping inline-block mr-0.5" />
                  {activeStream?.viewerCount} Viewers
                </span>

                <button
                  onClick={handleStopLive}
                  className="bg-slate-800 hover:bg-red-950 hover:text-red-400 border border-slate-700 hover:border-red-900/40 text-slate-300 p-2 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  Exit Live
                </button>
              </div>
            </div>

            {/* Simulated PK Battle Progress bar */}
            {activeStream?.pkBattle?.active && (
              <div className="bg-slate-950 px-4 py-3 border-b border-slate-800">
                <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                  <span className="text-rose-400 flex items-center gap-1">
                    🔴 Host: {activeStream.pkBattle.hostScore} pts
                  </span>
                  <span className="text-yellow-400">PK BATTLE TIME REMAINING</span>
                  <span className="text-blue-400 flex items-center gap-1">
                    🔵 {activeStream.pkBattle.opponentName}: {activeStream.pkBattle.opponentScore} pts
                  </span>
                </div>
                <div className="h-3 bg-slate-900 rounded-full overflow-hidden flex border border-slate-800">
                  <div
                    className="bg-gradient-to-r from-nepal-red to-rose-500 h-full transition-all duration-500"
                    style={{ width: `${getPkRatio()}%` }}
                  />
                  <div className="bg-gradient-to-r from-blue-500 to-sky-600 h-full flex-1 transition-all duration-500" />
                </div>
              </div>
            )}

            {/* Video View Placeholder with simulated background */}
            <div className="relative w-full aspect-video bg-slate-950 flex flex-col items-center justify-center p-8 text-center text-slate-400">
              <div className="absolute inset-0 bg-cover bg-center filter blur-lg opacity-25" style={{ backgroundImage: `url(${activeStream?.hostAvatar})` }}></div>
              <div className="relative z-10 space-y-4">
                <div className="w-20 h-20 bg-gradient-to-tr from-nepal-red to-amber-500 rounded-full mx-auto flex items-center justify-center border-4 border-slate-900 animate-pulse">
                  {activeStream?.isAudioOnly ? <Mic className="w-8 h-8 text-white" /> : <Tv className="w-8 h-8 text-white" />}
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-white">
                    {activeStream?.isAudioOnly ? "Simulated Audio Podcast Stream Running..." : "Active Live Video Transmission (1080p, 60fps)"}
                  </h4>
                  <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                    Routing packets securely through Cloud Run endpoints. Sub-seconds latency connection established globally.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Side Column (Active Chat & Gift selection) */}
      {selectedStreamId && activeStream && (
        <div className="w-full xl:w-[400px] flex flex-col gap-6">
          {/* Chat box */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 flex flex-col h-[320px]">
            <h3 className="text-xs font-black text-white uppercase tracking-wider pb-3 border-b border-slate-800 flex items-center justify-between">
              <span>Live Conversation</span>
              <span className="text-slate-500">System Logs Active</span>
            </h3>

            <div className="flex-1 overflow-y-auto space-y-2 py-3 pr-1 text-[11px]">
              {activeStream.chatMessages.map((msg) => {
                const isSystem = msg.user === "System";
                return (
                  <div
                    key={msg.id}
                    className={`p-2 rounded-xl border border-slate-800/20 ${
                      isSystem
                        ? "bg-rose-950/20 border-rose-900/30 text-rose-300 font-semibold"
                        : "bg-slate-950/60 text-slate-300"
                    }`}
                  >
                    {!isSystem && (
                      <span className="font-bold text-slate-400 inline-flex items-center gap-0.5 mr-1">
                        @{msg.user}
                        {isUserVerified(msg.user, userProfile) && <VerifiedBadge size="xs" />}
                        :
                      </span>
                    )}
                    <span>{msg.text}</span>
                  </div>
                );
              })}
            </div>

            <form onSubmit={handleSendMessage} className="pt-3 border-t border-slate-800 flex gap-2">
              <input
                type="text"
                required
                placeholder="Say hello to the host..."
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-nepal-red"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
              />
              <button
                type="submit"
                className="bg-nepal-red hover:bg-rose-700 text-white font-bold px-3.5 rounded-xl text-xs transition-all cursor-pointer"
              >
                Send
              </button>
            </form>
          </div>

          {/* Premium Gifting grid */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5">
            <h3 className="text-xs font-black text-white uppercase tracking-wider pb-3 border-b border-slate-800 flex justify-between items-center">
              <span>Send Virtual Gift</span>
              <span className="text-xs text-gold-accent flex items-center gap-0.5">
                🪙 <span className="font-black text-white">{userProfile?.coinBalance}</span>
              </span>
            </h3>

            {giftingError && (
              <div className="mt-3 bg-red-950/50 border border-red-900 text-red-300 p-2.5 rounded-xl text-[10px] flex flex-col gap-1.5">
                <span>{giftingError}</span>
                <button
                  onClick={() => onSwitchTab("wallet")}
                  className="text-left font-bold text-rose-400 hover:underline text-[10px]"
                >
                  Go to Wallet Shop ➔
                </button>
              </div>
            )}

            <div className="grid grid-cols-3 gap-2 mt-4">
              {GIFTS_CATALOG.map((gift) => (
                <button
                  key={gift.name}
                  onClick={() => handleSendGift(gift)}
                  className="bg-slate-950 border border-slate-800/60 p-2.5 rounded-xl text-center hover:border-slate-700 transition-all cursor-pointer flex flex-col items-center justify-center gap-1 group active:scale-95"
                >
                  <span className="text-2xl group-hover:scale-125 transition-all">{gift.icon}</span>
                  <span className="text-[10px] text-white font-bold truncate max-w-full">{gift.name}</span>
                  <span className={`text-[9px] font-black ${gift.color} flex items-center gap-0.5`}>
                    🪙 {gift.price}
                  </span>
                </button>
              ))}
            </div>

            <p className="text-[9px] text-slate-500 mt-4 text-center">
              100% of the coin value is transferred to the creator's revenue pool in real-time.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
