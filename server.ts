import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import fs from "fs";
import JSZip from "jszip";

dotenv.config();

// Initialize Gemini API client safely (using process.env.GEMINI_API_KEY)
let ai: GoogleGenAI | null = null;
try {
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini client successfully initialized.");
  } else {
    console.log("No valid GEMINI_API_KEY found. AI features will fallback to smart local rules.");
  }
} catch (err) {
  console.error("Error initializing GoogleGenAI client:", err);
}

const app = express();
app.use(express.json());

// ==========================================
// SIMULATED IN-MEMORY DATABASE STATE
// ==========================================

let userProfile = {
  username: "nepaliproud",
  fullName: "Aayush Shrestha",
  profilePhoto: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
  coverPhoto: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=800",
  bio: "Connecting Nepali youth globally 🇳🇵 | Content Creator | Tech Enthusiast",
  gender: "Male",
  country: "Nepal",
  city: "Kathmandu",
  language: "Nepali",
  socialLinks: {
    instagram: "https://instagram.com/aayush_np",
    tiktok: "https://tiktok.com/@aayush_np",
    youtube: "https://youtube.com/c/nepaliproud"
  },
  followersCount: 14200,
  followingCount: 382,
  isVerified: false,
  creatorBadge: "Gold Creator",
  creatorLevel: 15,
  isVip: true,
  coinBalance: 2450,
  giftRevenue: 850.50, // in USD
};

let walletTransactions = [
  { id: "tx_001", type: "Purchase", amount: 1000, cost: 9.99, method: "eSewa", date: "2026-06-28 14:20", status: "Success" },
  { id: "tx_002", type: "Gift Received", amount: 500, cost: 0, method: "Rose & Heart", date: "2026-06-29 18:45", status: "Completed" },
  { id: "tx_003", type: "Withdrawal", amount: -2000, cost: 20.00, method: "Khalti", date: "2026-06-30 09:15", status: "Pending Approval" }
];

let videos = [
  {
    id: "vid_1",
    author: "samip_dance",
    authorName: "Samip Regmi",
    authorAvatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100",
    isVerified: true,
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-girl-dancing-in-front-of-wall-with-drawings-34241-large.mp4",
    caption: "Representing Nepali Folk Fusion on the streets of London! 🇳🇵💃 #nepalidance #fusion #londonnepalese",
    category: "Dance",
    likes: 4230,
    likedByMe: false,
    comments: [
      { id: "c1", user: "bipin_kc", text: "Proud of you brother! Beautiful steps! 🙌", time: "2h ago" },
      { id: "c2", user: "nisha_grg", text: "This is pure art! Love from Kathmandu! ❤️", time: "1h ago" }
    ],
    shares: 890,
    savedByMe: false,
    views: 12500,
    hashtags: ["nepalidance", "fusion", "londonnepalese"]
  },
  {
    id: "vid_2",
    author: "everest_climber",
    authorName: "Mingma Sherpa",
    authorAvatar: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=100",
    isVerified: true,
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-hiker-conquering-a-mountain-summit-43187-large.mp4",
    caption: "The morning sun rising over the roof of the world. Sagarmatha camp 3. 🙏⛰️ #everest #nepal #majestic",
    category: "Adventure",
    likes: 8710,
    likedByMe: true,
    comments: [
      { id: "c3", user: "ram_giri", text: "Mind-blowing view! Jay Sagarmatha!", time: "5h ago" },
      { id: "c4", user: "sofia_travels", text: "This is on my bucket list forever!", time: "4h ago" }
    ],
    shares: 2450,
    savedByMe: true,
    views: 34100,
    hashtags: ["everest", "nepal", "majestic"]
  },
  {
    id: "vid_3",
    author: "nepal_cuisine",
    authorName: "Chef Rashmi",
    authorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100",
    isVerified: false,
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-cooking-in-a-modern-kitchen-with-fresh-ingredients-42353-large.mp4",
    caption: "Secret recipe to the fluffiest, juiciest home-made chicken MoMo! 🥟🔥 Sauce recipe included in bio. #momo #nepalifood #recipe",
    category: "Food",
    likes: 3120,
    likedByMe: false,
    comments: [
      { id: "c5", user: "shreeya_stha", text: "Tried this tonight, it was absolutely delicious!", time: "10h ago" },
      { id: "c6", user: "momo_lover_99", text: "MoMo is love, MoMo is life 🥟🇳🇵", time: "9h ago" }
    ],
    shares: 1120,
    savedByMe: false,
    views: 18900,
    hashtags: ["momo", "nepalifood", "recipe"]
  }
];

let liveStreams = [
  {
    id: "live_1",
    host: "preeya_music",
    hostName: "Preeya Adhikari",
    hostAvatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100",
    viewerCount: 1450,
    title: "Singing Nepali Retro Classics LIVE 🎙️🎸 Req your favs",
    category: "Music",
    isAudioOnly: false,
    status: "live",
    pkBattle: { active: false },
    topGifters: [
      { name: "Kiran_USA", coins: 8500 },
      { name: "Suresh_Doha", coins: 6200 },
      { name: "Arjun_Ktm", coins: 4100 }
    ],
    chatMessages: [
      { id: "m1", user: "Sujat_K", text: "Wow, what a beautiful voice! 🎶" },
      { id: "m2", user: "Kabita_R", text: "Please sing 'Resham Firiri'!" },
      { id: "m3", user: "System", text: "🌟 Kiran_USA sent Everest Trophy to Preeya Adhikari!" }
    ]
  },
  {
    id: "live_2",
    host: "ramesh_comedy",
    hostName: "Ramesh Parajuli",
    hostAvatar: "https://images.unsplash.com/photo-1489980508314-941910ded1f4?w=100",
    viewerCount: 940,
    title: "Late Night Standup & Roast Battle 🤣 (PK Battle Next)",
    category: "Comedy",
    isAudioOnly: false,
    status: "live",
    pkBattle: {
      active: true,
      opponentName: "Sandeep_Vlogs",
      opponentScore: 4800,
      hostScore: 5200,
      timeLeft: 120
    },
    topGifters: [
      { name: "Nischal_St", coins: 5000 },
      { name: "Himal_Grg", coins: 4500 }
    ],
    chatMessages: [
      { id: "m4", user: "Bikas_Np", text: "Ramesh bro is on fire today 😂" },
      { id: "m5", user: "Anil_9", text: "PK battle load up guys! Rose spam!" }
    ]
  }
];

let chats = [
  {
    id: "chat_1",
    name: "Subash Sharma (Sydney)",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100",
    type: "individual",
    messages: [
      { id: "msg_1", sender: "Subash Sharma (Sydney)", text: "Hey bro, are you attending the Nepal Festival in Sydney this weekend?", time: "10:15 AM", isRead: true },
      { id: "msg_2", sender: "Me", text: "Hey! Yes, I am definitely planning to. Let's meet up there!", time: "10:18 AM", isRead: true },
      { id: "msg_3", sender: "Subash Sharma (Sydney)", text: "Perfect, I'll call you when I get there. Jai Nepal!", time: "10:20 AM", isRead: true }
    ],
    unreadCount: 0,
    online: true,
  },
  {
    id: "chat_2",
    name: "Global Nepali Creators Club",
    avatar: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=100",
    type: "group",
    messages: [
      { id: "msg_4", sender: "Nisha_Ktm", text: "Guys, did you check the new virtual gift rewards? The Everest Trophy animation is insane!", time: "Yesterday", isRead: true },
      { id: "msg_5", sender: "Milan_Ldn", text: "Yes! The coin earnings rate is much better this month. Monitization update is live.", time: "Yesterday", isRead: true }
    ],
    unreadCount: 1,
    online: false,
  }
];

let communityPosts = [
  {
    id: "post_1",
    author: "Pranish Bhattarai",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100",
    time: "3 hours ago",
    group: "IT Professionals Nepal 🇳🇵",
    content: "With remote work spreading globally, what is the best payment gateway integration model for Nepali developers doing freelance contracts from North America/Europe? eSewa/Khalti payouts, Payoneer, or direct SWIFT?",
    likes: 42,
    commentsCount: 28,
    poll: {
      question: "Most preferred payment routing method for freelance work:",
      options: [
        { text: "Direct Bank SWIFT Transfer", votes: 124 },
        { text: "Payoneer / Wise Router", votes: 245 },
        { text: "Stripe Connect to local intermediary", votes: 88 },
        { text: "Crypto / Web3 alternative", votes: 34 }
      ],
      userVoted: null
    }
  },
  {
    id: "post_2",
    author: "Shruti Thapa",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100",
    time: "1 day ago",
    group: "Nepali Culture & Festivals",
    content: "Tihar Festival 2026 dates are officially announced! We are organizing a virtual Deusi-Bhailo group event with traditional live streaming and coin-gifting on NepLive+. Feel free to join if you reside outside Nepal!",
    likes: 125,
    commentsCount: 19
  }
];

let products = [
  {
    id: "prod_1",
    name: "Traditional Nepali Hand-woven Dhaka Topi",
    price: 15.00,
    priceInCoins: 1500,
    image: "https://images.unsplash.com/photo-1589308078059-be1415eab4c3?w=300",
    category: "Organic & Cultural",
    rating: 4.8,
    reviewsCount: 65,
    description: "Authentic, premium hand-woven Palpali Dhaka Topi made with pure cotton threads using age-old looms in Palpa, Nepal. Express international shipping available.",
    author: "Palpa Dhaka Udyog",
    stock: 25
  },
  {
    id: "prod_2",
    name: "Organic Himalayan Orthodox Loose Green Tea",
    price: 12.50,
    priceInCoins: 1250,
    image: "https://images.unsplash.com/photo-1597481499750-3e6b22637e12?w=300",
    category: "Organic & Cultural",
    rating: 4.9,
    reviewsCount: 112,
    description: "Premium single-estate orthodox organic green tea harvested at 6,000 feet in the pristine hills of Ilam, eastern Nepal.",
    author: "Himalayan Herbs Pvt",
    stock: 40
  },
  {
    id: "prod_3",
    name: "NepLive+ Exclusive Creator Hoodie",
    price: 29.99,
    priceInCoins: 3000,
    image: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=300",
    category: "Creator Merchandise",
    rating: 4.7,
    reviewsCount: 34,
    description: "Show your creator badge! Soft-combed organic cotton hoodie featuring a sleek neon red embroidered NepLive+ logo.",
    author: "NepLive Official Shop",
    stock: 8
  }
];

let jobs = [
  {
    id: "job_1",
    title: "Senior Flutter Engineer",
    company: "NepLive Tech Labs",
    location: "Kathmandu, Nepal (Hybrid)",
    salary: "NPR 180k - 250k / month",
    type: "Full-Time",
    experience: "4+ Years",
    logo: "🔴",
    description: "We are seeking a senior Flutter developer with experience in WebRTC, video streaming pipelines, audio mixers, and local persistence engines like SQLite or Hive to lead our mobile development team."
  },
  {
    id: "job_2",
    title: "Remote Customer Operations Specialist",
    company: "Sagarmatha Overseas Logistics",
    location: "Remote (Australia/USA Timezones)",
    salary: "USD 1,200 - 1,800 / month",
    type: "Remote / Contract",
    experience: "1+ Years",
    logo: "🏔️",
    description: "Assist our non-resident Nepali clients with international parcel tracking, customer coordination, and support inquiries. Fluency in both English and Nepali is mandatory."
  }
];

let newsArticles = [
  {
    id: "news_1",
    title: "Government Announces Launch of Unified Payment Interface for Cross-Border Transactions",
    category: "Business",
    source: "Himalayan Times",
    time: "2 hours ago",
    image: "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=300",
    summary: "The Nepal Rastra Bank has signed a bilateral agreement with international payment regulators to enable seamless QR-code-based cross-border payments for tourists and businesses."
  },
  {
    id: "news_2",
    title: "Nepali Para-Athlete Conquers New Heights with Incredible World Championship Gold",
    category: "Sports",
    source: "Nepal News",
    time: "5 hours ago",
    image: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=300",
    summary: "In a spectacular show of athletic endurance and willpower, Nepal's para-team secured three podium finishes including a historical gold medal in London."
  },
  {
    id: "news_3",
    title: "NepLive+ Announces $1M Creator Fund to Boost Original Nepali Arts & Folklore Videos",
    category: "Entertainment",
    source: "NepLive Newsroom",
    time: "Yesterday",
    image: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300",
    summary: "The global super app NepLive+ is launching an exclusive funding program for visual creators focusing on historical Nepalese storytelling, language preservation, and cultural folk dances."
  }
];

let musicTracks = [
  {
    id: "mus_1",
    title: "Resham Firiri (Lofi Chill Mix)",
    artist: "Sagar & The Beats",
    album: "Kathmandu Chillout",
    duration: "3:45",
    cover: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=100",
    category: "Creator Music"
  },
  {
    id: "mus_2",
    title: "Ep 42: Building Multi-Million Dollar Startups in Nepal",
    artist: "Sajha Guff Podcast",
    album: "Sajha Guff Tech Series",
    duration: "48:10",
    cover: "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=100",
    category: "Podcasts"
  },
  {
    id: "mus_3",
    title: "Muna Madan - Devkota Classics (Audiobook)",
    artist: "Pratima Adhikari (Narrator)",
    album: "Literary Gems of Nepal",
    duration: "1:24:15",
    cover: "https://images.unsplash.com/photo-1474932430478-367db26836c1?w=100",
    category: "Audio Books"
  }
];

let creatorAnalytics = {
  watchTimeHrs: 8420,
  followerGrowth: "+1,240 this month",
  monthlyEarnings: 1245.80,
  taxWithheld: 186.87,
  monetizedVideos: 12,
  reports: [
    { period: "June 2026", views: 245000, giftEarnings: 680.00, adEarnings: 450.00, status: "Paid" },
    { period: "May 2026", views: 198000, giftEarnings: 520.00, adEarnings: 310.00, status: "Paid" }
  ]
};

let creatorVerificationQueue = [
  { id: "v_1", username: "saroj_dance_stars", fullName: "Saroj Khanal", followers: 89000, channelName: "Saroj Dance Crew", status: "Pending", category: "Entertainment & Arts", documentProof: "https://instagram.com/saroj_dance_stars" },
  { id: "v_2", username: "momo_vlogger", fullName: "Kiran Thapa", followers: 4500, channelName: "Himalayan Food Vlogs", status: "Pending", category: "Food & Culinary", documentProof: "https://tiktok.com/@momo_vlogger" }
];

let flaggedComments = [
  { id: "fl_1", itemType: "Comment", content: "Go away spammers", author: "random_bot", reason: "Spam Link Pattern", status: "Flagged" }
];

// ==========================================
// ENDPOINTS
// ==========================================

// Get user profile
app.get("/api/user/profile", (req, res) => {
  res.json(userProfile);
});

// Update profile bio/settings
app.post("/api/user/profile/update", (req, res) => {
  const { bio, country, city, language, socialLinks } = req.body;
  if (bio !== undefined) userProfile.bio = bio;
  if (country !== undefined) userProfile.country = country;
  if (city !== undefined) userProfile.city = city;
  if (language !== undefined) userProfile.language = language;
  if (socialLinks !== undefined) userProfile.socialLinks = { ...userProfile.socialLinks, ...socialLinks };
  res.json({ success: true, profile: userProfile });
});

// Buy coins (packages)
app.post("/api/wallet/buy-coins", (req, res) => {
  const { amount, cost, method } = req.body;
  const pkgAmount = Number(amount);
  const pkgCost = Number(cost);
  if (!pkgAmount || !pkgCost || !method) {
    return res.status(400).json({ error: "Missing pack parameter specifications." });
  }

  userProfile.coinBalance += pkgAmount;
  
  const newTx = {
    id: "tx_" + Math.floor(Math.random() * 900000 + 100000),
    type: "Purchase",
    amount: pkgAmount,
    cost: pkgCost,
    method,
    date: new Date().toISOString().replace('T', ' ').substring(0, 16),
    status: "Success"
  };
  walletTransactions.unshift(newTx);

  res.json({ success: true, newBalance: userProfile.coinBalance, transaction: newTx });
});

// Transfer/Gift coins to host
app.post("/api/wallet/send-gift", (req, res) => {
  const { recipient, giftName, coinPrice } = req.body;
  const price = Number(coinPrice);
  if (userProfile.coinBalance < price) {
    return res.status(400).json({ error: "Insufficient Coin Balance! Please recharge your wallet." });
  }

  userProfile.coinBalance -= price;
  userProfile.giftRevenue += (price * 0.005); // Simulated revenue conversion (1 coin = 0.5 cents)

  // Append transaction log
  const newTx = {
    id: "tx_" + Math.floor(Math.random() * 900000 + 100000),
    type: "Gift Sent",
    amount: -price,
    cost: 0,
    method: `Gift: ${giftName} to ${recipient}`,
    date: new Date().toISOString().replace('T', ' ').substring(0, 16),
    status: "Completed"
  };
  walletTransactions.unshift(newTx);

  // If live stream, add a custom system chat message
  const targetLive = liveStreams.find(l => l.host === recipient || l.hostName === recipient);
  if (targetLive) {
    targetLive.chatMessages.push({
      id: "m_" + Math.random(),
      user: "System",
      text: `🎁 You sent ${giftName} to ${targetLive.hostName}! (+${price} Coins)`
    });
    // Add to top gifters list
    const existingGifter = targetLive.topGifters.find(g => g.name === "Me (" + userProfile.username + ")");
    if (existingGifter) {
      existingGifter.coins += price;
    } else {
      targetLive.topGifters.unshift({ name: "Me (" + userProfile.username + ")", coins: price });
    }
  }

  res.json({ success: true, newBalance: userProfile.coinBalance, giftRevenue: userProfile.giftRevenue, transaction: newTx });
});

// Withdraw earnings
app.post("/api/wallet/withdraw", (req, res) => {
  const { amountUSD, paymentMethod } = req.body;
  const usd = Number(amountUSD);
  if (userProfile.giftRevenue < usd) {
    return res.status(400).json({ error: "Withdraw amount exceeds your gift revenue earnings." });
  }

  userProfile.giftRevenue -= usd;

  const newTx = {
    id: "tx_" + Math.floor(Math.random() * 900000 + 100000),
    type: "Withdrawal",
    amount: -Math.floor(usd * 100), // represented as coins equivalent for index
    cost: usd,
    method: paymentMethod,
    date: new Date().toISOString().replace('T', ' ').substring(0, 16),
    status: "Pending Approval"
  };
  walletTransactions.unshift(newTx);

  res.json({ success: true, remainingRevenue: userProfile.giftRevenue, transaction: newTx });
});

app.get("/api/wallet/transactions", (req, res) => {
  res.json(walletTransactions);
});

// Videos
app.get("/api/videos", (req, res) => {
  res.json(videos);
});

app.post("/api/videos/comment", (req, res) => {
  const { videoId, text } = req.body;
  const video = videos.find(v => v.id === videoId);
  if (!video) return res.status(404).json({ error: "Video not found." });

  const newComment = {
    id: "c_" + Math.random(),
    user: userProfile.username,
    text,
    time: "Just now"
  };
  video.comments.push(newComment);
  res.json({ success: true, comment: newComment, video });
});

app.post("/api/videos/like", (req, res) => {
  const { videoId } = req.body;
  const video = videos.find(v => v.id === videoId);
  if (!video) return res.status(404).json({ error: "Video not found." });

  video.likedByMe = !video.likedByMe;
  if (video.likedByMe) {
    video.likes += 1;
  } else {
    video.likes -= 1;
  }
  res.json({ success: true, video });
});

// Live Streams
app.get("/api/live-streams", (req, res) => {
  res.json(liveStreams);
});

app.post("/api/live-streams/chat", (req, res) => {
  const { liveId, text } = req.body;
  const live = liveStreams.find(l => l.id === liveId);
  if (!live) return res.status(404).json({ error: "Live stream not found." });

  const newMsg = {
    id: "m_" + Math.random(),
    user: userProfile.username,
    text
  };
  live.chatMessages.push(newMsg);
  res.json({ success: true, message: newMsg, live });
});

// Go Live Simulation
app.post("/api/live-streams/start", (req, res) => {
  const { title, isAudioOnly } = req.body;
  const newLive = {
    id: "live_custom",
    host: userProfile.username,
    hostName: userProfile.fullName,
    hostAvatar: userProfile.profilePhoto,
    viewerCount: 1,
    title: title || "My Live Stream on NepLive+ 🇳🇵",
    category: "General",
    isAudioOnly: !!isAudioOnly,
    status: "live",
    pkBattle: { active: false },
    topGifters: [],
    chatMessages: [
      { id: "m_init", user: "System", text: "🚀 Your Live Stream started successfully! Invite viewers to join." }
    ]
  };
  // Prepend to live streams
  liveStreams = liveStreams.filter(l => l.id !== "live_custom");
  liveStreams.unshift(newLive);
  res.json({ success: true, live: newLive });
});

app.post("/api/live-streams/stop", (req, res) => {
  liveStreams = liveStreams.filter(l => l.id !== "live_custom");
  res.json({ success: true });
});

// Chat Messaging
app.get("/api/chats", (req, res) => {
  res.json(chats);
});

app.post("/api/chats/send", (req, res) => {
  const { chatId, text } = req.body;
  const targetChat = chats.find(c => c.id === chatId);
  if (!targetChat) return res.status(404).json({ error: "Chat thread not found" });

  const newMsg = {
    id: "msg_" + Math.random(),
    sender: "Me",
    text,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    isRead: true
  };
  targetChat.messages.push(newMsg);
  res.json({ success: true, message: newMsg, chat: targetChat });
});

// Communities
app.get("/api/communities", (req, res) => {
  res.json(communityPosts);
});

app.post("/api/communities/vote", (req, res) => {
  const { postId, optionIndex } = req.body;
  const post = communityPosts.find(p => p.id === postId);
  if (!post || !post.poll) return res.status(404).json({ error: "Poll not found." });

  if (post.poll.userVoted !== null) {
    // Revert previous vote
    post.poll.options[post.poll.userVoted].votes -= 1;
  }
  post.poll.userVoted = optionIndex;
  post.poll.options[optionIndex].votes += 1;
  res.json({ success: true, post });
});

app.post("/api/communities/post", (req, res) => {
  const { group, content, pollQuestion, pollOptions } = req.body;
  if (!content) return res.status(400).json({ error: "Post content cannot be empty." });

  let pollData = undefined;
  if (pollQuestion && pollOptions && pollOptions.length > 0) {
    pollData = {
      question: pollQuestion,
      options: pollOptions.map((o: string) => ({ text: o, votes: 0 })),
      userVoted: null
    };
  }

  const newPost = {
    id: "post_" + Math.random(),
    author: userProfile.fullName,
    avatar: userProfile.profilePhoto,
    time: "Just now",
    group: group || "General Lounge",
    content,
    likes: 0,
    commentsCount: 0,
    poll: pollData
  };

  communityPosts.unshift(newPost);
  res.json({ success: true, post: newPost });
});

// Marketplace Buy
app.post("/api/marketplace/buy", (req, res) => {
  const { productId } = req.body;
  const product = products.find(p => p.id === productId);
  if (!product) return res.status(404).json({ error: "Product not found" });

  if (userProfile.coinBalance < product.priceInCoins) {
    return res.status(400).json({ error: "Insufficient coin balance to purchase this product!" });
  }

  userProfile.coinBalance -= product.priceInCoins;
  product.stock -= 1;

  // Append transaction
  const newTx = {
    id: "tx_" + Math.floor(Math.random() * 900000 + 100000),
    type: "Marketplace Purchase",
    amount: -product.priceInCoins,
    cost: 0,
    method: `Order for: ${product.name}`,
    date: new Date().toISOString().replace('T', ' ').substring(0, 16),
    status: "Success"
  };
  walletTransactions.unshift(newTx);

  res.json({ success: true, newBalance: userProfile.coinBalance, product });
});

app.get("/api/marketplace/products", (req, res) => {
  res.json(products);
});

// Jobs Apply
app.post("/api/jobs/apply", (req, res) => {
  const { jobId, resumeName, message } = req.body;
  const job = jobs.find(j => j.id === jobId);
  if (!job) return res.status(404).json({ error: "Job listing not found" });

  res.json({
    success: true,
    message: `Application submitted successfully for ${job.title} at ${job.company}! Interview invitation will be routed to your email shortly.`
  });
});

app.get("/api/jobs", (req, res) => {
  res.json(jobs);
});

// News
app.get("/api/news", (req, res) => {
  res.json(newsArticles);
});

// Music
app.get("/api/music", (req, res) => {
  res.json(musicTracks);
});

// Creator Analytics
app.get("/api/creator/analytics", (req, res) => {
  const request = creatorVerificationQueue.find(v => v.username === userProfile.username);
  res.json({
    profile: userProfile,
    analytics: creatorAnalytics,
    verificationRequest: request || null
  });
});

// Admin Board
app.get("/api/admin/dashboard", (req, res) => {
  res.json({
    verificationQueue: creatorVerificationQueue,
    flaggedComments: flaggedComments,
    logs: [
      { id: "l1", action: "User verified", target: "@saroj_dance_stars", moderator: "Admin", time: "10 mins ago" },
      { id: "l2", action: "Video approved", target: "Everest sunrise vid", moderator: "AI Agent", time: "1h ago" }
    ]
  });
});

app.post("/api/admin/request-verification", (req, res) => {
  const { channelName, category, documentProof } = req.body;
  
  const existingIndex = creatorVerificationQueue.findIndex(v => v.username === userProfile.username);
  
  if (existingIndex !== -1) {
    const request = creatorVerificationQueue[existingIndex];
    if (request.status === "Approved") {
      return res.status(400).json({ error: "Your profile is already verified!" });
    } else {
      request.status = "Pending";
      request.channelName = channelName || userProfile.fullName;
      request.category = category || "General Creator";
      request.documentProof = documentProof || "Self-submitted portfolio links";
    }
  } else {
    creatorVerificationQueue.unshift({
      id: "v_" + Math.floor(Math.random() * 90000 + 10000),
      username: userProfile.username,
      fullName: userProfile.fullName,
      followers: userProfile.followersCount,
      channelName: channelName || userProfile.fullName,
      category: category || "General Creator",
      documentProof: documentProof || "https://github.com/nepaliproud-portfolio",
      status: "Pending"
    });
  }
  res.json({ success: true, queue: creatorVerificationQueue });
});

app.post("/api/admin/verify-creator", (req, res) => {
  const { id, action } = req.body; // action = "approve" or "reject"
  const idx = creatorVerificationQueue.findIndex(v => v.id === id);
  if (idx !== -1) {
    const request = creatorVerificationQueue[idx];
    if (action === "approve") {
      request.status = "Approved";
      if (request.username === userProfile.username) {
        userProfile.isVerified = true;
      }
    } else {
      request.status = "Rejected";
      if (request.username === userProfile.username) {
        userProfile.isVerified = false;
      }
    }
  }
  res.json({ success: true, queue: creatorVerificationQueue });
});

// ==========================================
// AI FEATURES POWERED BY GOOGLE GENAI
// ==========================================

// AI Caption Generator
app.post("/api/ai/generate-caption", async (req, res) => {
  const { prompt, category } = req.body;
  if (!prompt) return res.status(400).json({ error: "Please enter a descriptive theme prompt." });

  try {
    if (ai) {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Create an engaging social media short video caption (TikTok style) specifically centered around Nepal, Nepalese culture or global Nepali diaspora. Theme prompt: "${prompt}". Category: "${category || "General"}". Output ONLY the caption itself along with 3-4 highly relevant hashtags. Do not use any quotes or introductory sentences.`,
      });
      res.json({ caption: response.text?.trim() });
    } else {
      // High-quality fallback if Gemini is not setup
      const fallbackCaptions = [
        `Discovering beautiful Nepal 🇳🇵 ✨. ${prompt} #${category?.toLowerCase() || 'nepal'} #nepalive #nepaliart #explore`,
        `Jay Nepal! Enjoying life's simple details with a touch of organic vibes. ${prompt} #${category?.toLowerCase() || 'nepal'} #hamronepal #nepali`,
        `Bringing the heart of Kathmandu to the world stage. ${prompt} #${category?.toLowerCase() || 'nepal'} #diaspora #everest`
      ];
      res.json({ caption: fallbackCaptions[Math.floor(Math.random() * fallbackCaptions.length)] });
    }
  } catch (err: any) {
    console.error("AI caption generation error:", err);
    res.json({ caption: `Exploring the magic of ${category || 'Nepali'} culture! ✨ ${prompt} #nepal #nepalive #culture` });
  }
});

// AI Translation Engine (Supporting Nepali, English, Hindi)
app.post("/api/ai/translate", async (req, res) => {
  const { text, targetLanguage } = req.body;
  if (!text || !targetLanguage) {
    return res.status(400).json({ error: "Missing required translate parameters." });
  }

  try {
    if (ai) {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Translate the following text exactly into ${targetLanguage}. If the text contains Nepali words written in Romanizer form, translate them accurately to reflect their human meaning. Text: "${text}". Only return the translated text without extra explanation.`,
      });
      res.json({ translatedText: response.text?.trim() });
    } else {
      // Local fallback definitions
      let translated = text;
      if (targetLanguage === "Nepali") {
        if (text.toLowerCase().includes("hello") || text.toLowerCase().includes("hey")) translated = "नमस्ते (Namaste)";
        else if (text.toLowerCase().includes("proud")) translated = "मलाई नेपाली हुनुमा गर्व छ";
        else translated = `[नेपालीमा अनुवाद]: ${text}`;
      } else if (targetLanguage === "English") {
        if (text.includes("नमस्ते")) translated = "Hello / Greetings!";
        else if (text.includes("मलाई नेपाली हुनुमा गर्व छ")) translated = "I am proud to be Nepali";
        else translated = `[Translated to English]: ${text}`;
      } else {
        translated = `[Translated to ${targetLanguage}]: ${text}`;
      }
      res.json({ translatedText: translated });
    }
  } catch (err) {
    console.error("Translation failed:", err);
    res.json({ translatedText: `[Translation Fallback] ${text}` });
  }
});

// AI Chat Assistant & Grounding Support
app.post("/api/ai/chat-assistant", async (req, res) => {
  const { message, chatHistory } = req.body;
  if (!message) return res.status(400).json({ error: "Message cannot be empty." });

  try {
    if (ai) {
      const promptText = `You are the ultimate NepLive+ AI Virtual Assistant. Answer the user's inquiry with professional, warm, helpful advice. Use beautiful emojis and mention global Nepali connection and tourism whenever relevant. Include formatting.
Inquiry: "${message}"`;
      
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: promptText,
      });
      res.json({ responseText: response.text });
    } else {
      // Generous high-quality mock bot
      let reply = "";
      const msgLower = message.toLowerCase();
      if (msgLower.includes("coin") || msgLower.includes("wallet")) {
        reply = "🪙 **NepLive+ Coin Wallet Guide**\n\nTo manage your coins:\n1. Click on **Wallet** in the navigation panel.\n2. You can buy packages starting from **100 Coins up to 100,000 Coins**.\n3. We support premium local methods: **eSewa, Khalti, ConnectIPS** as well as international options like **Visa, Mastercard, and Stripe**!\n\nLet me know if you want to recharge now! 😊";
      } else if (msgLower.includes("gift") || msgLower.includes("everest")) {
        reply = "🎁 **Virtual Gifts on NepLive+**\n\nWe feature premium animated gifts designed with unique Nepali culture:\n- **Everest Trophy** ⛰️\n- **Himalayan Crown** 👑\n- **Rose & Heart** 🌹\n- **Yacht & Ferrari** 🏎️\n\nSending gifts transfers coins directly to the creator, converted at **100% genuine payouts** which they can withdraw via Khalti/eSewa!";
      } else if (msgLower.includes("monetize") || msgLower.includes("earn")) {
        reply = "💰 **Monetization and Creator Fund**\n\nNepLive+ offers multiple ways to earn:\n1. **Live Gifting**: Fans send you premium gifts during live audio/video streams.\n2. **Short Video Gifting**: Users can award gifts directly on your feed videos.\n3. **Creator Market**: Sell digital services, cultural goods, or your custom merchandise directly in the NepLive+ Marketplace!\n\nKeep posting high-quality, verified original content! 🇳🇵";
      } else {
        reply = `🇳🇵 **Namaste! Welcome to NepLive+ Customer Assistant** 🔴\n\nI am here to guide you through the NepLive+ Super App ecosystem.\n\n- Ask me about **Coin Wallets & khalti/eSewa payment methods**\n- Discover **Live Streaming PK Battles & traditional gifts**\n- Explore our **Marketplace and remote Job postings**\n- Get help generating **AI Captions** for your uploads!\n\nHow can I help you today?`;
      }
      res.json({ responseText: reply });
    }
  } catch (err) {
    console.error("AI assistant error:", err);
    res.json({ responseText: "Namaste! I am currently operating in standalone local mode. I am fully ready to support you with coins, marketplace inquiries, or setting up live streaming guidelines! 🇳🇵" });
  }
});

// AI Moderation Engine
app.post("/api/ai/moderate", async (req, res) => {
  const { text } = req.body;
  if (!text) return res.status(400).json({ error: "Text required." });

  try {
    if (ai) {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Analyze this content strictly for content moderation. Check if it contains toxic speech, scams, spam, or cyberbullying targeting individuals. Content: "${text}". Return a JSON object with properties 'isSafe' (boolean) and 'reason' (string or empty).`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isSafe: { type: Type.BOOLEAN },
              reason: { type: Type.STRING }
            },
            required: ["isSafe", "reason"]
          }
        }
      });
      res.json(JSON.parse(response.text || '{"isSafe": true, "reason": ""}'));
    } else {
      // Fallback
      const toxicWords = ["scam", "spam", "abuse", "hate", "fake"];
      const hasToxic = toxicWords.some(w => text.toLowerCase().includes(w));
      res.json({
        isSafe: !hasToxic,
        reason: hasToxic ? "Contains restricted content keywords (spam/scam/abuse)." : ""
      });
    }
  } catch (err) {
    res.json({ isSafe: true, reason: "" });
  }
});


// Helper to recursively package the workspace for full codebase downloads
function addFolderToZip(folderPath: string, zipInstance: JSZip, relativePath: string = "") {
  try {
    const items = fs.readdirSync(folderPath);
    for (const item of items) {
      if ([
        "node_modules", 
        ".git", 
        "dist", 
        "build", 
        ".next", 
        "coverage", 
        ".env", 
        "package-lock.json"
      ].includes(item)) {
        continue;
      }
      const fullPath = path.join(folderPath, item);
      const relPath = relativePath ? path.join(relativePath, item) : item;
      const stat = fs.statSync(fullPath);
      if (stat.isDirectory()) {
        addFolderToZip(fullPath, zipInstance, relPath);
      } else {
        const fileContent = fs.readFileSync(fullPath);
        zipInstance.file(relPath, fileContent);
      }
    }
  } catch (err) {
    console.error("Error zipping folder: " + folderPath, err);
  }
}

app.get("/api/admin/export-project", async (req, res) => {
  try {
    const zip = new JSZip();
    addFolderToZip(process.cwd(), zip);
    
    const content = await zip.generateAsync({ type: "nodebuffer" });
    
    res.setHeader("Content-Type", "application/zip");
    res.setHeader("Content-Disposition", "attachment; filename=neplive-plus-codebase.zip");
    res.send(content);
  } catch (err: any) {
    console.error("Failed to generate project ZIP:", err);
    res.status(500).json({ error: "Failed to generate project ZIP", details: err.message });
  }
});


// ==========================================
// STATIC CODE EXPORTS (DEPLOYMENT CONFIGS)
// ==========================================
app.get("/api/deployment/configs", (req, res) => {
  res.json({
    dockerfile: `FROM node:22-alpine
WORKDIR /usr/src/app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000
CMD ["node", "dist/server.cjs"]`,

    firestoreRules: `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    match /videos/{videoId} {
      allow read: if true;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null && resource.data.authorId == request.auth.uid;
    }
    match /videos/{videoId}/comments/{commentId} {
      allow read, create: if true;
      allow delete: if request.auth != null && resource.data.userId == request.auth.uid;
    }
    match /live_streams/{liveId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    match /chats/{chatId} {
      allow read, write: if request.auth != null && request.auth.uid in resource.data.participants;
    }
    match /marketplace_products/{prodId} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.token.isCreator == true;
    }
  }`,

    ciCdPipeline: `name: NepLive+ Production CI/CD Pipeline
on:
  push:
    branches: [ "main", "release/*" ]
jobs:
  build-and-test:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    - name: Use Node.js 22.x
      uses: actions/setup-node@v3
      with:
        node-version: 22.x
        cache: 'npm'
    - run: npm ci
    - run: npm run lint
    - run: npm run build
  deploy:
    needs: build-and-test
    runs-on: ubuntu-latest
    steps:
    - name: Authenticate to Google Cloud
      uses: google-github-actions/auth@v1
      with:
        credentials_json: \${{ secrets.GCP_SA_KEY }}
    - name: Build and Push Docker Image
      run: |
        gcloud auth configure-docker
        docker build -t gcr.io/\${{ secrets.GCP_PROJECT_ID }}/neplive-superapp:latest .
        docker push gcr.io/\${{ secrets.GCP_PROJECT_ID }}/neplive-superapp:latest
    - name: Deploy to Cloud Run
      run: |
        gcloud run deploy neplive-prod \\
          --image gcr.io/\${{ secrets.GCP_PROJECT_ID }}/neplive-superapp:latest \\
          --platform managed \\
          --region us-central1 \\
          --allow-unauthenticated \\
          --set-env-vars GEMINI_API_KEY=\${{ secrets.GEMINI_API_KEY }}`
  });
});

// ==========================================
// VITE OR PRODUCTION STATIC FILE SERVING
// ==========================================
async function startServer() {
  const PORT = 3000;

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`NepLive+ server running on http://localhost:${PORT}`);
  });
}

startServer();
