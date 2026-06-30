export interface UserProfile {
  username: string;
  fullName: string;
  profilePhoto: string;
  coverPhoto: string;
  bio: string;
  gender: string;
  country: string;
  city: string;
  language: string;
  socialLinks: {
    instagram: string;
    tiktok: string;
    youtube: string;
  };
  followersCount: number;
  followingCount: number;
  isVerified: boolean;
  creatorBadge: string;
  creatorLevel: number;
  isVip: boolean;
  coinBalance: number;
  giftRevenue: number;
}

export interface WalletTransaction {
  id: string;
  type: string;
  amount: number;
  cost: number;
  method: string;
  date: string;
  status: string;
}

export interface VideoComment {
  id: string;
  user: string;
  text: string;
  time: string;
}

export interface Video {
  id: string;
  author: string;
  authorName: string;
  authorAvatar: string;
  isVerified: boolean;
  videoUrl: string;
  caption: string;
  category: string;
  likes: number;
  likedByMe: boolean;
  comments: VideoComment[];
  shares: number;
  savedByMe: boolean;
  views: number;
  hashtags: string[];
}

export interface LiveStreamMessage {
  id: string;
  user: string;
  text: string;
}

export interface LiveStream {
  id: string;
  host: string;
  hostName: string;
  hostAvatar: string;
  viewerCount: number;
  title: string;
  category: string;
  isAudioOnly: boolean;
  status: string;
  pkBattle?: {
    active: boolean;
    opponentName?: string;
    opponentScore?: number;
    hostScore?: number;
    timeLeft?: number;
  };
  topGifters: { name: string; coins: number }[];
  chatMessages: LiveStreamMessage[];
}

export interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  time: string;
  isRead: boolean;
}

export interface ChatThread {
  id: string;
  name: string;
  avatar: string;
  type: string; // "individual" | "group"
  messages: ChatMessage[];
  unreadCount: number;
  online: boolean;
}

export interface PollOption {
  text: string;
  votes: number;
}

export interface CommunityPost {
  id: string;
  author: string;
  avatar: string;
  time: string;
  group: string;
  content: string;
  likes: number;
  commentsCount: number;
  poll?: {
    question: string;
    options: PollOption[];
    userVoted: number | null;
  };
}

export interface Product {
  id: string;
  name: string;
  price: number;
  priceInCoins: number;
  image: string;
  category: string;
  rating: number;
  reviewsCount: number;
  description: string;
  author: string;
  stock: number;
}

export interface JobListing {
  id: string;
  title: string;
  company: string;
  location: string;
  salary: string;
  type: string;
  experience: string;
  logo: string;
  description: string;
}

export interface NewsArticle {
  id: string;
  title: string;
  category: string;
  source: string;
  time: string;
  image: string;
  summary: string;
}

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: string;
  cover: string;
  category: string; // "Creator Music" | "Podcasts" | "Audio Books"
}
