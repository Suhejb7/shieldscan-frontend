import { StatusBadge } from "../StatusBadge";

function formatTime(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  } catch {
    return iso;
  }
}

export function RecentThreatsFeed({ scans, onViewAll }) {
  return (
    <div className="glass-card p-0 overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
        <div>
          <h3 className="heading-display text-sm text-zinc-200">Recent threats</h3>
          <p className="text-xs text-zinc-600">Latest scan activity</p>
        </div>
        {onViewAll && (
          <button type="button" onClick={onViewAll} className="btn-ghost text-xs py-1">
            View all →
          </button>
        )}
      </div>

      {scans.length === 0 ? (
        <p className="text-sm text-zinc-600 text-center py-10">No scans yet. Run your first analysis.</p>
      ) : (
        <div className="divide-y divide-white/5">
          {scans.map((scan) => {
            const isDanger = scan.status === "Dangerous";
            return (
              <div
                key={scan.id}
                className={`flex flex-wrap items-center gap-3 px-5 py-3.5 transition-colors hover:bg-white/[0.02] ${
                  isDanger ? "border-l-2 border-l-red-500 bg-red-500/[0.03]" : ""
                }`}
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-zinc-300 truncate">{scan.input_preview || "—"}</p>
                  <p className="text-xs text-zinc-600 mt-0.5 truncate">{scan.scam_category || "Uncategorized"}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`text-sm font-bold tabular-nums ${
                      isDanger ? "text-red-400" : scan.status === "Suspicious" ? "text-amber-400" : "text-emerald-400"
                    }`}
                  >
                    {scan.risk_score ?? 0}
                  </span>
                  <StatusBadge status={scan.status} />
                  <time className="text-[10px] text-zinc-600 font-mono hidden sm:block">
                    {formatTime(scan.created_at)}
                  </time>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
