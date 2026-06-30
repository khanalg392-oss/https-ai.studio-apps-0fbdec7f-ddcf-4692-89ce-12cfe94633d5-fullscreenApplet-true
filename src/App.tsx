import React, { useState, useEffect } from "react";
import AuthScreen from "./components/AuthScreen";
import Navigation from "./components/Navigation";
import VideoFeed from "./components/VideoFeed";
import LiveStreamArea from "./components/LiveStreamArea";
import MessagingTab from "./components/MessagingTab";
import CommunityTab from "./components/CommunityTab";
import MarketplaceTab from "./components/MarketplaceTab";
import JobsTab from "./components/JobsTab";
import NewsMusicTab from "./components/NewsMusicTab";
import WalletTab from "./components/WalletTab";
import CreatorDashboard from "./components/CreatorDashboard";
import AdminPanelTab from "./components/AdminPanelTab";
import DeploymentTab from "./components/DeploymentTab";
import { UserProfile } from "./types";

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState("feed");

  useEffect(() => {
    if (isLoggedIn) {
      fetchUserProfile();
    }
  }, [isLoggedIn]);

  const fetchUserProfile = async () => {
    try {
      const res = await fetch("/api/user/profile");
      const data = await res.json();
      setUserProfile(data);
    } catch (err) {
      console.error("Failed to load user profile: ", err);
    }
  };

  const handleCoinsUpdate = (newBalance: number) => {
    if (userProfile) {
      setUserProfile({
        ...userProfile,
        coinBalance: newBalance
      });
    }
  };

  const handleRevenueUpdate = (newRevenue: number) => {
    if (userProfile) {
      setUserProfile({
        ...userProfile,
        giftRevenue: newRevenue
      });
    }
  };

  const handleLoginSuccess = (username: string) => {
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserProfile(null);
  };

  if (!isLoggedIn) {
    return <AuthScreen onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row font-sans">
      {/* Sidebar Navigation (Desktop) & Bottom Navigation (Mobile) */}
      <Navigation
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        userProfile={userProfile}
        onLogout={handleLogout}
        onOpenChatbot={() => setActiveTab("chat")}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {(activeTab === "feed" || activeTab === "videos") && (
          <VideoFeed
            userProfile={userProfile}
            onCoinsUpdate={handleCoinsUpdate}
          />
        )}

        {activeTab === "live" && (
          <LiveStreamArea
            userProfile={userProfile}
            onCoinsUpdate={handleCoinsUpdate}
            onSwitchTab={setActiveTab}
          />
        )}

        {(activeTab === "chat" || activeTab === "chats") && <MessagingTab />}

        {activeTab === "community" && <CommunityTab userProfile={userProfile} />}

        {activeTab === "marketplace" && (
          <MarketplaceTab
            userProfile={userProfile}
            onCoinsUpdate={handleCoinsUpdate}
            onSwitchTab={setActiveTab}
          />
        )}

        {activeTab === "jobs" && <JobsTab />}

        {(activeTab === "news_music" || activeTab === "news-music") && <NewsMusicTab />}

        {activeTab === "wallet" && (
          <WalletTab
            userProfile={userProfile}
            onCoinsUpdate={handleCoinsUpdate}
            onRevenueUpdate={handleRevenueUpdate}
          />
        )}

        {(activeTab === "creator" || activeTab === "creator-hub") && <CreatorDashboard />}

        {activeTab === "admin" && <AdminPanelTab />}

        {activeTab === "deployment" && <DeploymentTab />}
      </main>
    </div>
  );
}
