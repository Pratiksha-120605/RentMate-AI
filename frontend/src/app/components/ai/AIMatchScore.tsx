import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

// Reusable props interface required by the user
export interface AIMatchProps {
  score: number;
  explanation?: string;
}

interface Props extends AIMatchProps {
  reasons?: string[];
  summary?: string;
  size?: "sm" | "lg";
  className?: string;
}

function compatibilityLevel(score: number) {
  const s = Math.max(0, Math.min(100, Math.round(score)));
  if (s >= 90) return { label: "Excellent", color: "#16A34A" /* green-600 */ };
  if (s >= 75) return { label: "Good", color: "#2563EB" /* blue-600 */ };
  if (s >= 50) return { label: "Moderate", color: "#D97706" /* amber-600 */ };
  return { label: "Poor", color: "#DC2626" /* red-600 */ };
}

export function AIMatchScore({ score, explanation = "", reasons = [], summary, size = "sm", className }: Props) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));

  const level = compatibilityLevel(clamped);

  if (size === "sm") {
    return (
      <div
        className={cn(
          "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold shadow-sm",
          className,
        )}
        style={{ background: `linear-gradient(90deg, ${level.color}33, ${level.color}66)` }}
      >
        <Sparkles className="h-3.5 w-3.5" />
        <span>AI Match {clamped}%</span>
        <span className="ml-2 text-[10px] font-medium uppercase tracking-wider" style={{ color: level.color }}>{level.label}</span>
      </div>
    );
  }

  const radius = 44; // slightly smaller for better padding
  const stroke = 10;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className={cn("rounded-2xl border bg-card p-5 shadow-sm", className)}>
      <div className="flex items-start gap-5">
        <div className="relative h-28 w-28 shrink-0">
          <svg viewBox="0 0 120 120" className="h-28 w-28 -rotate-90">
            <circle cx="60" cy="60" r={radius} strokeWidth={stroke} className="fill-none stroke-muted" />
            <circle
              cx="60"
              cy="60"
              r={radius}
              strokeWidth={stroke}
              strokeLinecap="round"
              className="fill-none transition-all"
              stroke={level.color}
              strokeDasharray={circumference}
              strokeDashoffset={offset}
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
            <span className="text-3xl font-bold tracking-tight">{clamped}%</span>
            <span className="text-xs font-medium uppercase tracking-wider" style={{ color: level.color }}>{level.label}</span>
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <p className="text-sm font-semibold">{summary ?? "AI Compatibility"}</p>
          </div>

          <p className="mt-3 text-sm text-muted-foreground">{explanation}</p>

          {reasons.length > 0 && (
            <ul className="mt-3 space-y-1.5">
              {reasons.map((r, i) => (
                <li key={i} className="flex gap-2 text-sm text-muted-foreground">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: level.color }} />
                  {r}
                </li>
              ))}
            </ul>
          )}

          <div className="mt-4 text-sm text-muted-foreground">
            <strong className="text-foreground">How to interpret:</strong> Scores 90–100 are <span style={{ color: "#16A34A" }}>Excellent</span>, 75–89 are <span style={{ color: "#2563EB" }}>Good</span>, 50–74 are <span style={{ color: "#D97706" }}>Moderate</span>, and below 50 are <span style={{ color: "#DC2626" }}>Poor</span>.
          </div>
        </div>
      </div>
    </div>
  );
}
