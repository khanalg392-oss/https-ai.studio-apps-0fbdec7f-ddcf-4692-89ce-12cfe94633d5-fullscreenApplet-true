import React from "react";
import { Check } from "lucide-react";

interface VerifiedBadgeProps {
  className?: string;
  size?: "xs" | "sm" | "md" | "lg";
}

export const isUserVerified = (username?: string, userProfile?: any): boolean => {
  if (!username) return false;
  const normalized = username.toLowerCase().replace("@", "").trim();
  
  // If it's the current user, check their verified status
  if (userProfile && (normalized === userProfile.username?.toLowerCase() || normalized === "me")) {
    return !!userProfile.isVerified;
  }
  
  // Hardcoded verified creator lists in NepLive+
  const verifiedUsers = [
    "nepaliproud", // standard username of Aayush
    "samip_dance", 
    "everest_climber", 
    "saroj_dance_stars", 
    "preeya_music", 
    "ramesh_comedy",
    "palpa dhaka udyog",
    "neplive official shop",
    "bipin_kc", // let's verify vip commenters too!
    "nisha_grg"
  ];
  return verifiedUsers.includes(normalized);
};

export default function VerifiedBadge({ className = "", size = "sm" }: VerifiedBadgeProps) {
  const sizeClasses = {
    xs: "w-3 h-3",
    sm: "w-3.5 h-3.5",
    md: "w-4 h-4",
    lg: "w-5 h-5"
  };

  const iconClasses = {
    xs: "w-2 h-2 stroke-[5]",
    sm: "w-2.5 h-2.5 stroke-[4.5]",
    md: "w-3 h-3 stroke-[4.5]",
    lg: "w-3.5 h-3.5 stroke-[4.5]"
  };

  return (
    <span 
      className={`inline-flex items-center justify-center rounded-full bg-[#3B82F6] text-white font-bold shadow-md shadow-blue-500/25 shrink-0 select-none ${sizeClasses[size]} ${className}`}
      title="Verified NepLive+ User"
    >
      <Check className={`${iconClasses[size]} text-white shrink-0`} />
    </span>
  );
}
