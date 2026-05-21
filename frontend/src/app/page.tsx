"use client";

import { useState, useCallback } from "react";
import URLScanner from "@/components/URLScanner";
import TextAnalyzer from "@/components/TextAnalyzer";
import ImageScanner from "@/components/ImageScanner";
import { AnalysisResult } from "@/lib/api";

type Tab = "url" | "text" | "image";

const TABS: { id: Tab; label: string; icon: string; desc: string }[] = [
  { id: "url", label: "URL Scanner", icon: "🔗", desc: "Facebook · TikTok · YouTube · News" },
  { id: "text", label: "Text Analyzer", icon: "📝", desc: "Posts · Headlines · Captions" },
  { id: "image", label: "Image / OCR", icon: "🖼️", desc: "Screenshots · Memes · Photos" },
];

interface SessionStats {
  fakeDetected: number;
  propagandaPosts: number;
  trollIndicators: number;
  sourcesFlagged: number;
}

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<Tab>("url");
  const [stats, setStats] = useState<SessionStats>({
    fakeDetected: 0,
    propagandaPosts: 0,
    trollIndicators: 0,
    sourcesFlagged: 0,
  });

  const handleResult = useCallback((r: AnalysisResult) => {
    setStats((prev) => ({
      fakeDetected: prev.fakeDetected + (r.verdict === "FAKE" || r.verdict === "MISLEADING" ? 1 : 0),
      propagandaPosts: prev.propagandaPosts + (r.propaganda_techniques?.length > 0 ? 1 : 0),
      trollIndicators: prev.trollIndicators + (r.troll_farm_indicators?.length > 0 ? 1 : 0),
      sourcesFlagged: prev.sourcesFlagged + (r.fake_news_score >= 70 ? 1 : 0),
    }));
  }, []);

  const STAT_CARDS = [
    { label: "Fake News Detected", value: stats.fakeDetected, icon: "🚨", color: "border-danger text-danger" },
    { label: "Propaganda Posts", value: stats.propagandaPosts, icon: "📢", color: "border-warning text-warning" },
    { label: "Troll Indicators", value: stats.trollIndicators, icon: "🤖", color: "border-primary text-primary" },
    { label: "High-Risk Items", value: stats.sourcesFlagged, icon: "⚠️", color: "border-warning text-warning" },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Topbar */}
      <header className="border-b border-border bg-surface sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="text-2xl animate-flicker">🛡️</div>
            <div>
              <h1 className="text-base font-black text-primary tracking-widest leading-none">
                PROPAGANDA<span className="text-foreground">SHIELD</span>
              </h1>
              <p className="text-xs text-muted leading-none">AI Fake News Detector · PH Edition</p>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-success">
              <span className="w-2 h-2 rounded-full bg-success animate-pulse inline-block" />
              AI ONLINE
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Hero */}
        <div className="text-center space-y-3 py-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-danger-dim border border-danger text-danger text-xs font-semibold tracking-widest animate-pulse-red">
            🔴 ACTIVE MONITORING · ELECTION SEASON
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-foreground leading-tight">
            Detect{" "}
            <span className="text-danger">Fake News</span> &{" "}
            <span className="text-warning">Propaganda</span>
            <br />
            <span className="text-primary">Before It Spreads</span>
          </h2>
          <p className="text-muted max-w-xl mx-auto text-sm leading-relaxed">
            AI-powered analysis of political misinformation, propaganda techniques, troll farm activity,
            and coordinated manipulation — specialized for Philippine social media.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {STAT_CARDS.map((card) => (
            <div
              key={card.label}
              className={`rounded-xl border bg-surface p-4 ${card.color}`}
            >
              <div className="text-2xl mb-1">{card.icon}</div>
              <div className="text-2xl font-black font-mono">{card.value}</div>              <div className="text-xs text-muted mt-1">{card.label}</div>
            </div>
          ))}
        </div>

        {/* Scanner Panel */}
        <div className="rounded-2xl border border-border bg-surface overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-border">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 px-4 py-4 text-left transition-colors ${
                  activeTab === tab.id
                    ? "bg-surface-alt border-b-2 border-primary"
                    : "hover:bg-surface-alt/50"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">{tab.icon}</span>
                  <div>
                    <div
                      className={`text-sm font-semibold ${
                        activeTab === tab.id ? "text-primary" : "text-foreground"
                      }`}
                    >
                      {tab.label}
                    </div>
                    <div className="text-xs text-muted hidden sm:block">{tab.desc}</div>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === "url" && <URLScanner onResult={handleResult} />}
            {activeTab === "text" && <TextAnalyzer onResult={handleResult} />}
            {activeTab === "image" && <ImageScanner onResult={handleResult} />}
          </div>
        </div>

        {/* Info Grid */}
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            {
              icon: "🗳️",
              title: "Election Misinformation",
              desc: "Detects false claims about candidates, vote counts, and election integrity used to manipulate Filipino voters.",
            },
            {
              icon: "🤖",
              title: "Troll Farm Detection",
              desc: "Identifies coordinated inauthentic behavior patterns, bot-like posting, and astroturfing campaigns.",
            },
            {
              icon: "🎭",
              title: "Deepfake Indicators",
              desc: "Analyzes image metadata and visual patterns for signs of AI-generated or manipulated media.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-border bg-surface p-5 space-y-2"
            >
              <div className="text-3xl">{item.icon}</div>
              <h3 className="font-bold text-foreground">{item.title}</h3>
              <p className="text-sm text-muted leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>


      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-12 py-8 text-center text-xs text-muted space-y-2">
        <div>
          PropagandaShield · AI-powered misinformation detection for the Philippines ·{" "}
          <span className="text-primary">Free &amp; Open Source</span>
        </div>
        <div className="text-muted/60">
          Developed by{" "}
          <span className="text-foreground font-semibold">Anabelle Velasquez</span>
        </div>
      </footer>
    </div>
  );
}

