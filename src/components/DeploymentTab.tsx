import React, { useState } from "react";
import { Terminal, ShieldCheck, Cpu, Code2, BookOpen, Copy, Check } from "lucide-react";

export default function DeploymentTab() {
  const [activeCodeTab, setActiveCodeTab] = useState<"docker" | "cicd" | "firestore" | "flutter" | "guide">("docker");
  const [copied, setCopied] = useState(false);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const DOCKER_CODE = `# Multi-Stage production-ready build for NepLive+
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:18-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --only=production
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server.ts ./server.ts

EXPOSE 3000
CMD ["node", "dist/server.cjs"]`;

  const CICD_CODE = `# .github/workflows/deploy.yml
name: NepLive+ Production Pipeline
on:
  push:
    branches: [ main, release/* ]

jobs:
  test_and_build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Install Node.js
        uses: actions/setup-node@v3
        with:
          node-version: 18
          cache: 'npm'
      - name: Install dependencies
        run: npm ci
      - name: Security Linter
        run: npm run lint
      - name: Build Assets
        run: npm run build
      - name: Dockerize and Push to Artifacts
        run: |
          docker build -t gcr.io/\${{ secrets.GCP_PROJECT_ID }}/neplive-core:latest .
          # Auth & Push command snippets`;

  const FIRESTORE_CODE = `// firestore.rules
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    match /live_streams/{streamId} {
      allow read: if true;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null && resource.data.hostId == request.auth.uid;
    }
    match /wallets/{walletId} {
      allow read: if request.auth != null && request.auth.uid == walletId;
      allow write: if false; // System authorative ledger updates only
    }
  }
}`;

  const FLUTTER_CODE = `// lib/models/live_stream.dart
import 'dart:convert';

class LiveStream {
  final String id;
  final String hostName;
  final String host;
  final String hostAvatar;
  final String title;
  final int viewerCount;
  final String category;
  final bool isAudioOnly;

  LiveStream({
    required this.id,
    required this.hostName,
    required this.host,
    required this.hostAvatar,
    required this.title,
    required this.viewerCount,
    required this.category,
    required this.isAudioOnly,
  });

  factory LiveStream.fromJson(Map<String, dynamic> json) {
    return LiveStream(
      id: json['id'] ?? '',
      hostName: json['hostName'] ?? '',
      host: json['host'] ?? '',
      hostAvatar: json['hostAvatar'] ?? '',
      title: json['title'] ?? '',
      viewerCount: json['viewerCount'] ?? 0,
      category: json['category'] ?? '',
      isAudioOnly: json['isAudioOnly'] ?? false,
    );
  }
}`;

  const GUIDE_TEXT = `## NepLive+ Enterprise Deployment Playbook

### 1. Secrets Configuration
Provision the following secret keys in Google Cloud Secret Manager or AWS Systems Manager parameter store:
- \`GEMINI_API_KEY\`: For comments translation & video content tagging.
- \`DATABASE_URL\`: For durable enterprise SQL persistence.
- \`STRIPE_SECRET_KEY\` & \`KHALTI_SECRET_KEY\`: For payment tunnels.

### 2. Live Audio/Video Low Latency Setup
To support sub-second delay, deploy a WebRTC/SFU cluster (using Kurento, Janus, or Mediasoup) in a dedicated GKE cluster with regional proxies.

### 3. App Store & Google Play Deployments
- **Android Gradle**: Sign release using keytools, configure Proguard to obfuscate client classes.
- **iOS TestFlight**: Setup Fastlane pipeline delivering matching provisioning profiles automatically on build merge.`;

  const getCode = () => {
    switch (activeCodeTab) {
      case "docker": return DOCKER_CODE;
      case "cicd": return CICD_CODE;
      case "firestore": return FIRESTORE_CODE;
      case "flutter": return FLUTTER_CODE;
      case "guide": return GUIDE_TEXT;
      default: return "";
    }
  };

  return (
    <div className="flex-1 bg-slate-950 p-4 md:p-8 flex flex-col gap-6 max-w-6xl mx-auto pb-24 md:pb-8">
      {/* Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
        <h2 className="text-lg font-display font-extrabold text-white flex items-center gap-2">
          <Terminal className="w-5.5 h-5.5 text-rose-500 animate-pulse" /> DevOps Production Blueprints
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Production scripts, infrastructure configurations, and Flutter mobile Dart model structures.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Navigation Sidebar */}
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-3xl space-y-2 lg:col-span-1">
          <button
            onClick={() => setActiveCodeTab("docker")}
            className={`w-full text-left text-xs font-bold py-2.5 px-3 rounded-xl flex items-center gap-2 cursor-pointer transition-all ${
              activeCodeTab === "docker" ? "bg-rose-500/10 text-rose-400" : "text-slate-400 hover:text-white"
            }`}
          >
            <Cpu className="w-4 h-4" /> Dockerfile Spec
          </button>
          <button
            onClick={() => setActiveCodeTab("cicd")}
            className={`w-full text-left text-xs font-bold py-2.5 px-3 rounded-xl flex items-center gap-2 cursor-pointer transition-all ${
              activeCodeTab === "cicd" ? "bg-rose-500/10 text-rose-400" : "text-slate-400 hover:text-white"
            }`}
          >
            <Terminal className="w-4 h-4" /> CI/CD Workflow
          </button>
          <button
            onClick={() => setActiveCodeTab("firestore")}
            className={`w-full text-left text-xs font-bold py-2.5 px-3 rounded-xl flex items-center gap-2 cursor-pointer transition-all ${
              activeCodeTab === "firestore" ? "bg-rose-500/10 text-rose-400" : "text-slate-400 hover:text-white"
            }`}
          >
            <ShieldCheck className="w-4 h-4" /> Firestore Security
          </button>
          <button
            onClick={() => setActiveCodeTab("flutter")}
            className={`w-full text-left text-xs font-bold py-2.5 px-3 rounded-xl flex items-center gap-2 cursor-pointer transition-all ${
              activeCodeTab === "flutter" ? "bg-rose-500/10 text-rose-400" : "text-slate-400 hover:text-white"
            }`}
          >
            <Code2 className="w-4 h-4" /> Flutter SDK Dart Model
          </button>
          <button
            onClick={() => setActiveCodeTab("guide")}
            className={`w-full text-left text-xs font-bold py-2.5 px-3 rounded-xl flex items-center gap-2 cursor-pointer transition-all ${
              activeCodeTab === "guide" ? "bg-rose-500/10 text-rose-400" : "text-slate-400 hover:text-white"
            }`}
          >
            <BookOpen className="w-4 h-4" /> Deployment Playbook
          </button>
        </div>

        {/* Code display terminal */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 lg:col-span-3 flex flex-col h-[450px]">
          <div className="flex justify-between items-center pb-3 border-b border-slate-800 mb-4">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
              File: {activeCodeTab === "guide" ? "PLAYBOOK.md" : activeCodeTab === "docker" ? "Dockerfile" : "blueprint_code"}
            </span>

            <button
              onClick={() => handleCopy(getCode())}
              className="text-xs text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4.5 h-4.5 text-emerald-400" /> Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" /> Copy Snippet
                </>
              )}
            </button>
          </div>

          <div className="flex-1 overflow-y-auto font-mono text-xs text-slate-300 leading-relaxed bg-slate-950 p-4 rounded-2xl border border-slate-800/40">
            {activeCodeTab === "guide" ? (
              <div className="space-y-4 whitespace-pre-line text-slate-300 font-sans text-xs">
                {GUIDE_TEXT}
              </div>
            ) : (
              <pre className="whitespace-pre">{getCode()}</pre>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
