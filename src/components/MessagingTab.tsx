import React, { useState, useEffect, useRef } from "react";
import {
  MessageSquare,
  Send,
  User,
  Paperclip,
  Smile,
  Mic,
  Video,
  CheckCheck,
  Search,
  Users,
  MoreVertical,
  Circle
} from "lucide-react";
import { ChatThread, ChatMessage } from "../types";

export default function MessagingTab() {
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [messageText, setMessageText] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showEmojiPanel, setShowEmojiPanel] = useState(false);

  const activeThread = threads.find((t) => t.id === activeThreadId);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    fetchChats();
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [activeThread?.messages, isTyping]);

  const fetchChats = async () => {
    try {
      const res = await fetch("/api/chats");
      const data = await res.json();
      setThreads(data);
      if (data.length > 0 && !activeThreadId) {
        setActiveThreadId(data[0].id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText || !activeThreadId) return;

    try {
      const res = await fetch("/api/chats/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatId: activeThreadId, text: messageText })
      });
      const data = await res.json();
      if (data.success) {
        setThreads((prev) => prev.map((t) => (t.id === activeThreadId ? data.chat : t)));
        const sentMsg = messageText;
        setMessageText("");

        // Trigger remote typing simulation
        triggerRemoteReplySimulation(activeThreadId, sentMsg);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const triggerRemoteReplySimulation = (chatId: string, userMsg: string) => {
    setIsTyping(true);

    const threadObj = threads.find(t => t.id === chatId);
    const hostName = threadObj ? threadObj.name : "Subash Sharma";

    // Dynamic reply mapping based on user keywords
    let replyText = "Namaste! Glad to connect with you on NepLive+. Hope everything is going great on your side!";
    const lower = userMsg.toLowerCase();
    if (lower.includes("sydney") || lower.includes("australia") || lower.includes("festival")) {
      replyText = "Yes bro! The Sydney Nepal Festival starts at 11 AM. Lots of MoMo stalls and live music. Meet you near the main gate! 🇳🇵🇦🇺";
    } else if (lower.includes("gift") || lower.includes("everest") || lower.includes("coin")) {
      replyText = "The NepLive+ virtual gifting system is fully loaded. Creators here in Australia are cashing out thousands directly! 🚀";
    } else if (lower.includes("hello") || lower.includes("hey") || lower.includes("namaste")) {
      replyText = `Namaste! Pleased to meet you. Greetings from ${chatId === 'chat_1' ? 'Sydney 🇦🇺' : 'the Global Creators Group 🇳🇵'}. How's the Super App holding up?`;
    }

    setTimeout(() => {
      setIsTyping(false);
      // Construct reply message
      const newReply: ChatMessage = {
        id: "msg_reply_" + Math.random(),
        sender: hostName,
        text: replyText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isRead: false
      };

      setThreads((prev) => {
        return prev.map((t) => {
          if (t.id === chatId) {
            return {
              ...t,
              messages: [...t.messages, newReply],
              unreadCount: t.unreadCount + 1
            };
          }
          return t;
        });
      });
    }, 3000);
  };

  const handleEmojiClick = (emoji: string) => {
    setMessageText((prev) => prev + emoji);
    setShowEmojiPanel(false);
  };

  const filteredThreads = threads.filter((t) =>
    t.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex-1 bg-slate-950 p-4 md:p-8 flex flex-col md:flex-row gap-6 max-w-6xl mx-auto h-[calc(100vh-80px)] md:h-[650px] pb-24 md:pb-8">
      {/* Sidebar thread list */}
      <div className="w-full md:w-80 bg-slate-900 border border-slate-800 rounded-3xl flex flex-col overflow-hidden">
        {/* Search header */}
        <div className="p-4 border-b border-slate-800 space-y-3">
          <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
            <MessageSquare className="w-4 h-4 text-rose-500" /> Messaging Tunnel
          </h3>
          <div className="relative">
            <Search className="absolute inset-y-0 left-3 my-auto w-3.5 h-3.5 text-slate-500" />
            <input
              type="text"
              placeholder="Search chat thread..."
              className="w-full bg-slate-950 border border-slate-800 text-xs text-white pl-9 pr-3 py-2 rounded-xl focus:outline-none focus:border-nepal-red"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* List of chat items */}
        <div className="flex-1 overflow-y-auto space-y-1 p-2">
          {filteredThreads.map((thread) => (
            <button
              key={thread.id}
              onClick={() => {
                setActiveThreadId(thread.id);
                // Reset unread count locally
                setThreads((prev) =>
                  prev.map((t) => (t.id === thread.id ? { ...t, unreadCount: 0 } : t))
                );
              }}
              className={`w-full flex items-center gap-3 p-3 rounded-2xl text-left transition-all ${
                activeThreadId === thread.id
                  ? "bg-slate-950 border border-slate-800/80"
                  : "hover:bg-slate-950/45 text-slate-400"
              }`}
            >
              <div className="relative shrink-0">
                <img
                  src={thread.avatar}
                  alt={thread.name}
                  className="w-10 h-10 rounded-full object-cover border border-slate-800"
                />
                {thread.online && (
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border border-slate-900" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-200 truncate">{thread.name}</h4>
                  {thread.unreadCount > 0 && (
                    <span className="bg-nepal-red text-[8px] font-black text-white w-4 h-4 rounded-full flex items-center justify-center animate-pulse">
                      {thread.unreadCount}
                    </span>
                  )}
                </div>
                <p className="text-[10px] text-slate-500 mt-1 truncate">
                  {thread.messages[thread.messages.length - 1]?.text || "No conversations yet."}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Main chat window */}
      <div className="flex-1 bg-slate-900 border border-slate-800 rounded-3xl flex flex-col overflow-hidden">
        {activeThread ? (
          <>
            {/* Header channel */}
            <div className="bg-slate-950/60 p-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={activeThread.avatar}
                  alt={activeThread.name}
                  className="w-9 h-9 rounded-full object-cover border border-slate-800"
                />
                <div>
                  <h4 className="text-xs font-bold text-white">{activeThread.name}</h4>
                  <p className="text-[9px] text-slate-500 flex items-center gap-1.5">
                    {activeThread.online ? (
                      <>
                        <Circle className="w-1.5 h-1.5 fill-emerald-500 text-emerald-500 shrink-0" /> Active Now
                      </>
                    ) : (
                      "Offline"
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => alert("Simulating encrypted voice call tunnel...")}
                  className="p-2 hover:bg-slate-800 rounded-xl text-slate-400 hover:text-white transition-all cursor-pointer"
                  title="Voice Call"
                >
                  <Mic className="w-4 h-4" />
                </button>
                <button
                  onClick={() => alert("Simulating high-definition video call tunnel...")}
                  className="p-2 hover:bg-slate-800 rounded-xl text-slate-400 hover:text-white transition-all cursor-pointer"
                  title="Video Call"
                >
                  <Video className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Chat Timeline */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-950/40">
              {activeThread.messages.map((msg) => {
                const isMe = msg.sender === "Me";
                return (
                  <div
                    key={msg.id}
                    className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                  >
                    <div className="max-w-[75%] space-y-1">
                      <div className={`p-3 rounded-2xl text-xs leading-relaxed ${
                        isMe
                          ? "bg-nepal-red text-white rounded-tr-none shadow-md shadow-rose-950/10"
                          : "bg-slate-800 text-slate-200 rounded-tl-none border border-slate-700/50"
                      }`}>
                        {msg.text}
                      </div>
                      <div className={`flex items-center gap-1 text-[9px] text-slate-500 ${isMe ? "justify-end" : "justify-start"}`}>
                        <span>{msg.time}</span>
                        {isMe && <CheckCheck className="w-3.5 h-3.5 text-sky-400" />}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Typing indicator */}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-slate-800 text-slate-400 py-2.5 px-4 rounded-2xl rounded-tl-none text-[11px] flex items-center gap-1">
                    <span className="font-bold">{activeThread.name} is composing</span>
                    <span className="animate-bounce">.</span>
                    <span className="animate-bounce delay-100">.</span>
                    <span className="animate-bounce delay-200">.</span>
                  </div>
                </div>
              )}
            </div>

            {/* Input message form with shortcuts */}
            <div className="p-4 border-t border-slate-800 bg-slate-900">
              <form onSubmit={handleSendMessage} className="flex gap-2 relative">
                <button
                  type="button"
                  onClick={() => setShowEmojiPanel(!showEmojiPanel)}
                  className="p-2.5 bg-slate-950 border border-slate-800 hover:bg-slate-800 rounded-xl text-slate-400 transition-all cursor-pointer"
                  title="Emoji list"
                >
                  <Smile className="w-4.5 h-4.5" />
                </button>

                {showEmojiPanel && (
                  <div className="absolute bottom-14 left-0 bg-slate-950 border border-slate-800 p-3 rounded-2xl grid grid-cols-6 gap-2 z-50">
                    {["🇳🇵", "🥟", "🔥", "⛰️", "👑", "❤️", "👍", "🤣", "🌟", "🙌", "👋", "🎵"].map((em) => (
                      <button
                        key={em}
                        type="button"
                        onClick={() => handleEmojiClick(em)}
                        className="text-lg hover:bg-slate-800 p-1.5 rounded transition-all cursor-pointer"
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                )}

                <input
                  type="text"
                  required
                  placeholder="Enter secure message..."
                  className="flex-1 bg-slate-950 border border-slate-800 focus:outline-none focus:border-nepal-red rounded-xl px-4 text-xs text-white"
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                />

                <button
                  type="button"
                  onClick={() => alert("Mime attachment loader opened (images, documents, audio clips supported).")}
                  className="p-2.5 bg-slate-950 border border-slate-800 hover:bg-slate-800 rounded-xl text-slate-400 transition-all cursor-pointer"
                  title="Attach File"
                >
                  <Paperclip className="w-4.5 h-4.5" />
                </button>

                <button
                  type="submit"
                  className="bg-gradient-to-r from-nepal-red to-rose-600 hover:to-rose-700 text-white font-bold p-2.5 px-4 rounded-xl text-xs transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-4 h-4" /> Send
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-slate-500 text-center">
            <MessageSquare className="w-12 h-12 text-slate-800 mb-2" />
            <h4 className="font-bold text-white">Select a Chat Connection</h4>
            <p className="text-xs max-w-xs mt-1">Pick an active creator thread to initiate safe encrypted communications.</p>
          </div>
        )}
      </div>
    </div>
  );
}
