import { AnalysisResult } from "@/lib/api";

const VERDICT_CONFIG = {
  FAKE: { label: "FAKE NEWS", color: "text-danger", bg: "bg-danger-dim border-danger" },
  MISLEADING: { label: "MISLEADING", color: "text-warning", bg: "bg-warning-dim border-warning" },
  SATIRE: { label: "SATIRE", color: "text-primary", bg: "bg-primary-dim/20 border-primary" },
  UNVERIFIED: { label: "UNVERIFIED", color: "text-muted", bg: "bg-surface-alt border-border" },
  LIKELY_REAL: { label: "LIKELY REAL", color: "text-success", bg: "bg-success-dim border-success" },
};

const BIAS_LABELS: Record<string, string> = {
  FAR_LEFT: "Far Left",
  LEFT: "Left",
  CENTER_LEFT: "Center-Left",
  CENTER: "Center",
  CENTER_RIGHT: "Center-Right",
  RIGHT: "Right",
  FAR_RIGHT: "Far Right",
  NONE: "None",
};

function ScoreBar({
  label,
  value,
  color = "bg-primary",
  danger = false,
}: {
  label: string;
  value: number;
  color?: string;
  danger?: boolean;
}) {
  const barColor =
    danger && value > 70
      ? "bg-danger"
      : danger && value > 40
      ? "bg-warning"
      : color;

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs text-muted">
        <span>{label}</span>
        <span className="font-mono font-bold text-foreground">{value}%</span>
      </div>
      <div className="h-2 rounded-full bg-surface-alt overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${barColor}`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

export default function ResultCard({ result }: { result: AnalysisResult }) {
  const cfg = VERDICT_CONFIG[result.verdict] ?? VERDICT_CONFIG.UNVERIFIED;

  return (
    <div className="space-y-4">
      {/* Verdict Banner */}
      <div
        className={`rounded-xl border-2 p-4 flex items-center gap-4 ${cfg.bg} ${
          result.verdict === "FAKE" ? "animate-pulse-red" : ""
        }`}
      >
        <span className="text-3xl">
          {result.verdict === "FAKE"
            ? "🚨"
            : result.verdict === "MISLEADING"
            ? "⚠️"
            : result.verdict === "LIKELY_REAL"
            ? "✅"
            : result.verdict === "SATIRE"
            ? "🎭"
            : "❓"}
        </span>
        <div className="flex-1">
          <div className={`text-xl font-black tracking-widest ${cfg.color}`}>
            {cfg.label}
          </div>
          <div className="text-sm text-muted mt-0.5">
            Confidence: <span className="text-foreground font-semibold">{result.confidence}%</span>
          </div>
        </div>
      </div>

      {/* Score Bars */}
      <div
        className="rounded-xl border border-border bg-surface p-4 space-y-3"
        style={{ borderColor: "var(--border)" }}
      >
        <h3 className="text-xs font-semibold uppercase tracking-widest text-muted mb-2">
          Threat Scores
        </h3>
        <ScoreBar label="Fake News Score" value={result.fake_news_score} danger />
        <ScoreBar label="AI-Generated Likelihood" value={result.ai_generated_likelihood} danger />
        <ScoreBar label="Political Bias Strength" value={result.bias_score} danger />
        <ScoreBar
          label="Sentiment Intensity"
          value={result.sentiment_score}
          color="bg-primary"
        />
      </div>

      {/* Sentiment & Bias */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-border bg-surface p-3">
          <div className="text-xs text-muted uppercase tracking-wider mb-1">Sentiment</div>
          <div
            className={`font-bold ${
              result.sentiment === "INCITING"
                ? "text-danger"
                : result.sentiment === "NEGATIVE"
                ? "text-warning"
                : result.sentiment === "POSITIVE"
                ? "text-success"
                : "text-muted"
            }`}
          >
            {result.sentiment}
          </div>
        </div>
        <div className="rounded-xl border border-border bg-surface p-3">
          <div className="text-xs text-muted uppercase tracking-wider mb-1">Political Bias</div>
          <div className="font-bold text-primary text-sm">
            {BIAS_LABELS[result.political_bias] || result.political_bias}
          </div>
        </div>
      </div>

      {/* Propaganda Techniques */}
      {result.propaganda_techniques.length > 0 && (
        <div className="rounded-xl border border-border bg-surface p-4">
          <h3 className="text-xs font-semibold uppercase tracking-widest text-muted mb-2">
            Propaganda Techniques Detected
          </h3>
          <div className="flex flex-wrap gap-2">
            {result.propaganda_techniques.map((t) => (
              <span
                key={t}
                className="text-xs px-2 py-1 rounded-full bg-danger-dim border border-danger text-danger font-medium"
              >
                {t}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Red Flags */}
      {result.red_flags.length > 0 && (
        <div className="rounded-xl border border-border bg-surface p-4">
          <h3 className="text-xs font-semibold uppercase tracking-widest text-warning mb-2">
            ⚠ Red Flags
          </h3>
          <ul className="space-y-1">
            {result.red_flags.map((f, i) => (
              <li key={i} className="text-sm text-foreground flex gap-2">
                <span className="text-danger mt-0.5">›</span>
                {f}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Troll Farm Indicators */}
      {result.troll_farm_indicators.length > 0 && (
        <div className="rounded-xl border border-danger bg-danger-dim p-4">
          <h3 className="text-xs font-semibold uppercase tracking-widest text-danger mb-2">
            🤖 Troll Farm Indicators
          </h3>
          <ul className="space-y-1">
            {result.troll_farm_indicators.map((ind, i) => (
              <li key={i} className="text-sm text-foreground flex gap-2">
                <span className="text-danger mt-0.5">›</span>
                {ind}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Summary */}
      <div className="rounded-xl border border-border bg-surface-alt p-4 space-y-2">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-muted">AI Summary</h3>
        <p className="text-sm text-foreground leading-relaxed">{result.summary}</p>
        <div className="pt-2 border-t border-border">
          <h4 className="text-xs text-primary font-semibold uppercase tracking-wider mb-1">
            Recommendation
          </h4>
          <p className="text-sm text-foreground">{result.recommendation}</p>
        </div>
      </div>
    </div>
  );
}
