import { CredibilityInfo } from "@/lib/api";

function CredibilityBar({ score }: { score: number }) {
  const color =
    score >= 70 ? "bg-success" : score >= 40 ? "bg-warning" : "bg-danger";
  return (
    <div className="h-2 rounded-full bg-surface-alt overflow-hidden flex-1">
      <div
        className={`h-full rounded-full ${color} transition-all duration-700`}
        style={{ width: `${score}%` }}
      />
    </div>
  );
}

export default function CredibilityBadge({
  credibility,
}: {
  credibility: CredibilityInfo;
}) {
  const scoreColor =
    credibility.credibility_score >= 70
      ? "text-success"
      : credibility.credibility_score >= 40
      ? "text-warning"
      : "text-danger";

  return (
    <div className="rounded-xl border border-border bg-surface p-4 space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-muted">
          Source Credibility
        </h3>
        <span
          className={`text-xl font-black font-mono ${scoreColor}`}
        >
          {credibility.credibility_score}/100
        </span>
      </div>
      <div className="flex items-center gap-3">
        <CredibilityBar score={credibility.credibility_score} />
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs text-foreground font-mono font-semibold">
          {credibility.domain}
        </span>
        <span className="text-xs px-2 py-0.5 rounded-full bg-surface-alt border border-border text-muted">
          {credibility.label}
        </span>
        {!credibility.known_source && (
          <span className="text-xs px-2 py-0.5 rounded-full bg-warning-dim border border-warning text-warning">
            Unknown Source
          </span>
        )}
      </div>
    </div>
  );
}
