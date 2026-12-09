import { Flame, Calendar, Award } from "lucide-react";
import { useProjectsData } from "@/hooks/useProjectsData";

const LEVEL_COLORS = [
  "bg-secondary",
  "bg-emerald-900/70",
  "bg-emerald-700",
  "bg-emerald-500",
  "bg-emerald-400",
];

function formatShortDate(dateStr) {
  if (!dateStr) return null;
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function GithubStreak() {
  const { data, isLoading, isError } = useProjectsData();
  const streak = data?.streak;
  const contributions = data?.profile?.contributions ?? 0;

  if (isLoading) {
    return (
      <div
        className="rounded-xl border border-border bg-secondary/30 p-5 animate-pulse"
        aria-label="Loading GitHub streak"
      >
        <div className="h-4 w-36 bg-secondary rounded mb-4" />
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="h-14 bg-secondary rounded-lg" />
          <div className="h-14 bg-secondary rounded-lg" />
          <div className="h-14 bg-secondary rounded-lg" />
        </div>
        <div className="h-3 bg-secondary rounded w-full" />
      </div>
    );
  }

  if (isError || !streak) {
    return (
      <div className="rounded-xl border border-border bg-secondary/30 p-5 text-center">
        <p className="text-xs text-muted-foreground">
          Streak statistics are currently unavailable.
        </p>
      </div>
    );
  }

  const startLabel = formatShortDate(streak.startDate);
  const lastLabel = formatShortDate(streak.lastActiveDate);
  const recentDays = streak.recentDays ?? [];

  return (
    <div className="rounded-xl border border-border bg-secondary/30 p-5">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <Flame className="w-4 h-4 text-primary" />
          <h4 className="text-sm font-semibold text-foreground">Current GitHub Streak</h4>
        </div>
        {streak.activeToday && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary/15 text-primary text-[11px] font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            Active Today
          </span>
        )}
      </div>

      <div className="grid grid-cols-3 gap-3 text-center mb-4">
        <div className="rounded-lg bg-background/50 border border-border/60 p-3">
          <div className="text-2xl font-bold text-primary">{streak.current}</div>
          <div className="text-[11px] text-muted-foreground font-mono">Current Days</div>
        </div>
        <div className="rounded-lg bg-background/50 border border-border/60 p-3">
          <div className="text-2xl font-bold text-foreground flex items-center justify-center gap-1">
            <Award className="w-4 h-4 text-primary/80" />
            {streak.longest}
          </div>
          <div className="text-[11px] text-muted-foreground font-mono">Longest Days</div>
        </div>
        <div className="rounded-lg bg-background/50 border border-border/60 p-3">
          <div className="text-2xl font-bold text-foreground">
            {contributions.toLocaleString()}+
          </div>
          <div className="text-[11px] text-muted-foreground font-mono">Last Year</div>
        </div>
      </div>

      {recentDays.length > 0 && (
        <div className="mb-3">
          <div className="flex items-center justify-between text-[11px] text-muted-foreground font-mono mb-1.5">
            <span>Last {recentDays.length} days</span>
            <span>{streak.activeToday ? "Streak intact" : "Ready for today"}</span>
          </div>
          <div
            className="grid gap-1"
            style={{ gridTemplateColumns: `repeat(${recentDays.length}, minmax(0, 1fr))` }}
          >
            {recentDays.map((day) => (
              <div
                key={day.date}
                title={`${day.date}: level ${day.level}`}
                className={`h-2.5 rounded-sm ${LEVEL_COLORS[Math.min(day.level, 4)] || LEVEL_COLORS[0]}`}
              />
            ))}
          </div>
        </div>
      )}

      {(startLabel || lastLabel) && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground font-mono pt-2 border-t border-border/50">
          {startLabel && (
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3 h-3 text-primary/80" />
              Since {startLabel}
            </span>
          )}
          {lastLabel && <span>Last commit: {lastLabel}</span>}
        </div>
      )}
    </div>
  );
}
