import React from "react";
import {
  Video,
  Radio,
  Wallet,
  MessageSquare,
  Users,
  ShoppingBag,
  Briefcase,
  Music,
  BarChart3,
  Settings,
  ShieldAlert,
  LogOut,
  HelpCircle,
  Gem,
  Award,
  BookOpen
} from "lucide-react";
import { UserProfile } from "../types";
import VerifiedBadge from "./VerifiedBadge";

interface NavigationProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  userProfile: UserProfile | null;
  onLogout: () => void;
  onOpenChatbot: () => void;
}

export default function Navigation({
  activeTab,
  setActiveTab,
  userProfile,
  onLogout,
  onOpenChatbot
}: NavigationProps) {
  const menuItems = [
    { id: "videos", label: "Short Videos", icon: Video, color: "hover:text-rose-500" },
    { id: "live", label: "Live Streams", icon: Radio, color: "hover:text-red-500", badge: "LIVE" },
    { id: "wallet", label: "Coin Wallet", icon: Wallet, color: "hover:text-yellow-400" },
    { id: "chats", label: "Messaging", icon: MessageSquare, color: "hover:text-sky-400", unread: true },
    { id: "community", label: "Community", icon: Users, color: "hover:text-emerald-400" },
    { id: "marketplace", label: "Marketplace", icon: ShoppingBag, color: "hover:text-orange-400" },
    { id: "jobs", label: "Jobs Hub", icon: Briefcase, color: "hover:text-blue-400" },
    { id: "news-music", label: "News & Audio", icon: Music, color: "hover:text-indigo-400" },
    { id: "creator-hub", label: "Creator Studio", icon: BarChart3, color: "hover:text-violet-400" },
    { id: "admin", label: "Admin Console", icon: ShieldAlert, color: "hover:text-amber-500", restricted: true },
    { id: "deployment", label: "Deployment Docs", icon: BookOpen, color: "hover:text-teal-400" }
  ];

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 border-r border-slate-800 h-screen sticky top-0 shrink-0 text-slate-300">
        {/* Brand Banner */}
        <div className="p-6 border-b border-slate-800 flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-tr from-nepal-red to-rose-600 rounded-xl flex items-center justify-center border border-gold-accent/20">
            <span className="text-white font-display font-extrabold text-sm tracking-wide">NL+</span>
          </div>
          <div>
            <h1 className="text-lg font-display font-extrabold leading-tight">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">NepLive</span>
              <span className="text-nepal-red font-black">+</span>
            </h1>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Super App</p>
          </div>
        </div>

        {/* User Stats Card */}
        {userProfile && (
          <div className="p-4 mx-4 mt-4 bg-slate-950/80 border border-slate-800/60 rounded-2xl flex flex-col gap-2">
            <div className="flex items-center gap-2.5">
              <img
                src={userProfile.profilePhoto}
                alt={userProfile.fullName}
                className="w-9 h-9 rounded-full object-cover border-2 border-nepal-red/40"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1">
                  <span className="text-xs font-bold text-white truncate">{userProfile.fullName}</span>
                  {userProfile.isVerified && (
                    <VerifiedBadge size="xs" />
                  )}
                </div>
                <p className="text-[10px] text-slate-400 truncate">@{userProfile.username}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-slate-900 text-center">
              <div className="bg-slate-900 p-1.5 rounded-lg border border-slate-800/40">
                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Coins</p>
                <div className="flex items-center justify-center gap-0.5 mt-0.5">
                  <span className="text-xs font-extrabold text-gold-accent">🪙</span>
                  <span className="text-xs font-black text-white">{userProfile.coinBalance}</span>
                </div>
              </div>
              <div className="bg-slate-900 p-1.5 rounded-lg border border-slate-800/40">
                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Level</p>
                <div className="flex items-center justify-center gap-0.5 mt-0.5">
                  <span className="text-xs font-bold text-amber-400">⚡</span>
                  <span className="text-xs font-black text-white">{userProfile.creatorLevel}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Items list */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all duration-200 cursor-pointer ${item.color} ${
                  isActive
                    ? "bg-nepal-red/15 text-rose-400 border-l-4 border-nepal-red shadow-sm"
                    : "text-slate-400 hover:bg-slate-800/40"
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-rose-400" : ""}`} />
                <span className="flex-1 text-left">{item.label}</span>
                {item.badge && (
                  <span className="text-[8px] font-black bg-nepal-red text-white px-1.5 py-0.5 rounded-md animate-pulse">
                    {item.badge}
                  </span>
                )}
                {item.unread && (
                  <span className="w-2 h-2 bg-sky-400 rounded-full"></span>
                )}
                {item.restricted && (
                  <span className="text-[9px] text-amber-500 border border-amber-500/25 px-1 rounded-sm uppercase tracking-tighter">
                    Staff
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer actions */}
        <div className="p-4 border-t border-slate-800 space-y-2">
          <button
            onClick={onOpenChatbot}
            className="w-full bg-slate-800/60 border border-slate-700 hover:bg-slate-800 text-slate-300 font-semibold py-2 px-3 rounded-xl text-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span className="text-rose-400">🤖</span> NepLive+ AI Bot
          </button>
          <button
            onClick={onLogout}
            className="w-full hover:bg-red-950/20 hover:text-red-400 text-slate-400 font-semibold py-2 px-3 rounded-xl text-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Logout Session
          </button>
          <p className="text-[9px] text-slate-600 text-center uppercase tracking-widest font-bold">
            v1.0.5 • Build Stable
          </p>
        </div>
      </aside>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-slate-900 border-t border-slate-800 z-50 flex justify-around items-center h-16 px-2 text-slate-400">
        {menuItems.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center py-1 flex-1 relative ${
                isActive ? "text-rose-400 font-bold" : "hover:text-white"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[9px] mt-1 tracking-tight truncate max-w-[64px]">{item.label}</span>
              {item.badge && (
                <span className="absolute top-1 right-3 w-2 h-2 bg-nepal-red rounded-full"></span>
              )}
              {item.unread && (
                <span className="absolute top-1 right-3 w-1.5 h-1.5 bg-sky-400 rounded-full"></span>
              )}
            </button>
          );
        })}
        {/* Floating AI launcher */}
        <button
          onClick={onOpenChatbot}
          className="flex flex-col items-center justify-center py-1 flex-1 text-slate-400"
        >
          <span className="text-base">🤖</span>
          <span className="text-[9px] mt-1 font-bold">AI Bot</span>
        </button>
      </nav>
    </>
  );
}
