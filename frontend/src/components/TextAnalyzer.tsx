"use client";

import { useState } from "react";
import { analyzeText, TextAnalysisResponse, AnalysisResult } from "@/lib/api";
import ResultCard from "@/components/ResultCard";
import CredibilityBadge from "@/components/CredibilityBadge";

export default function TextAnalyzer({ onResult }: { onResult?: (r: AnalysisResult) => void }) {
  const [text, setText] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TextAnalysisResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await analyzeText(text.trim(), sourceUrl.trim() || undefined);
      setResult(data);
      if (data.analysis) onResult?.(data.analysis);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setLoading(false);
    }
  }

  const charCount = text.length;
  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <div className="space-y-6">
      <form onSubmit={handleAnalyze} className="space-y-4">
        {/* Text Input */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="block text-sm font-medium text-muted uppercase tracking-wider">
              Text / Post / Caption / Headline
            </label>
            <span className="text-xs text-muted font-mono">
              {wordCount} words · {charCount}/4000 chars
            </span>
          </div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, 4000))}
            placeholder="Paste any social media post, news headline, caption, or article text here..."
            rows={7}
            required
            className="w-full bg-surface-alt border border-border rounded-lg px-4 py-3 text-foreground placeholder:text-muted focus:outline-none focus:border-primary text-sm resize-none font-mono leading-relaxed"
          />
        </div>

        {/* Optional Source URL */}
        <div className="space-y-1">
          <label className="block text-xs text-muted uppercase tracking-wider">
            Source URL (optional – for credibility check)
          </label>
          <input
            type="url"
            value={sourceUrl}
            onChange={(e) => setSourceUrl(e.target.value)}
            placeholder="https://example.com/article"
            className="w-full bg-surface-alt border border-border rounded-lg px-4 py-2.5 text-foreground placeholder:text-muted focus:outline-none focus:border-primary text-sm"
          />
        </div>

        {/* Quick Paste Examples */}
        <div className="flex flex-wrap gap-2">
          <span className="text-xs text-muted">Quick test:</span>
          {[
            "BREAKING: Government hiding vote manipulation!",
            "Vote for candidate X or your family suffers!",
            "Scientists discover cure hidden by elites.",
          ].map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => setText(sample)}
              className="text-xs px-2 py-1 rounded bg-surface-alt border border-border text-muted hover:text-primary hover:border-primary transition-colors"
            >
              &quot;{sample.slice(0, 30)}...&quot;
            </button>
          ))}
        </div>

        <button
          type="submit"
          disabled={loading || !text.trim()}
          className="w-full py-3 rounded-lg bg-primary text-black font-bold tracking-wider hover:bg-primary/80 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? "ANALYZING WITH AI..." : "ANALYZE FOR PROPAGANDA"}
        </button>
      </form>

      {/* Loading */}
      {loading && (
        <div className="rounded-xl border border-border bg-surface p-6 text-center space-y-2">
          <div className="text-3xl animate-spin-slow inline-block">🔍</div>
          <p className="text-primary font-mono text-sm tracking-widest">
            RUNNING NLP ANALYSIS...
          </p>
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
          {result.credibility && <CredibilityBadge credibility={result.credibility} />}
          <ResultCard result={result.analysis} />
        </div>
      )}
    </div>
  );
}
