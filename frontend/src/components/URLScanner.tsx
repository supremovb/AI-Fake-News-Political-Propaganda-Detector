"use client";

import { useState } from "react";
import { analyzeURL, URLAnalysisResponse, AnalysisResult } from "@/lib/api";
import ResultCard from "@/components/ResultCard";
import CredibilityBadge from "@/components/CredibilityBadge";

const PLATFORM_ICONS: Record<string, string> = {
  Facebook: "🔵",
  TikTok: "🎵",
  YouTube: "🔴",
  "Twitter/X": "🐦",
  Instagram: "📸",
  Web: "🌐",
};

export default function URLScanner({ onResult }: { onResult?: (r: AnalysisResult) => void }) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<URLAnalysisResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleScan(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await analyzeURL(url.trim());
      setResult(data);
      if (data.analysis) onResult?.(data.analysis);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Scan failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Input */}
      <form onSubmit={handleScan} className="space-y-3">
        <label className="block text-sm font-medium text-muted uppercase tracking-wider">
          Social Media / News URL
        </label>
        <div className="flex gap-2">
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://facebook.com/post/... or https://tiktok.com/@..."
            required
            className="flex-1 bg-surface-alt border border-border rounded-lg px-4 py-3 text-foreground placeholder:text-muted focus:outline-none focus:border-primary text-sm"
          />
          <button
            type="submit"
            disabled={loading || !url.trim()}
            className="px-6 py-3 rounded-lg bg-primary text-black font-bold text-sm tracking-wider hover:bg-primary/80 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? "SCANNING..." : "SCAN"}
          </button>
        </div>
        <p className="text-xs text-muted">
          Supports Facebook, TikTok, YouTube, Twitter/X, Instagram, and news sites
        </p>
      </form>

      {/* Loading */}
      {loading && (
        <div className="rounded-xl border border-border bg-surface p-8 text-center space-y-3">
          <div className="text-4xl animate-spin-slow inline-block">⚡</div>
          <p className="text-primary font-mono text-sm tracking-widest">
            SCANNING URL FOR PROPAGANDA...
          </p>
          <p className="text-xs text-muted">Fetching content → Running AI analysis</p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-danger bg-danger-dim p-4 text-danger text-sm">
          🚨 {error}
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="space-y-4">
          {/* URL Metadata */}
          <div className="rounded-xl border border-border bg-surface p-4 space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-xl">
                {PLATFORM_ICONS[result.platform] || "🌐"}
              </span>
              <span className="font-semibold text-primary">{result.platform}</span>
            </div>
            {result.title && (
              <p className="text-sm text-foreground font-medium">
                &quot;{result.title}&quot;
              </p>
            )}
            <p className="text-xs text-muted break-all">{result.url}</p>
            {result.scrape_error && (
              <p className="text-xs text-warning">
                ⚠ {result.scrape_error} AI analysis based on URL context.
              </p>
            )}
          </div>

          {/* Source Credibility */}
          <CredibilityBadge credibility={result.credibility} />

          {/* AI Analysis */}
          <ResultCard result={result.analysis} />
        </div>
      )}
    </div>
  );
}
