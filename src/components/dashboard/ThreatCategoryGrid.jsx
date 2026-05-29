const ICONS = {
  banking: "🏦",
  giveaway: "🎁",
  delivery: "📦",
  job: "💼",
  crypto: "₿",
  social: "💬",
};

export function ThreatCategoryGrid({ categories }) {
  const max = Math.max(...categories.map((c) => c.count), 1);

  return (
    <div className="glass-card">
      <h3 className="heading-display text-sm text-zinc-200 mb-1">Threat categories</h3>
      <p className="text-xs text-zinc-600 mb-4">Detected scam types</p>
      <div className="space-y-2">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="flex items-center gap-3 rounded-lg bg-white/[0.02] border border-white/5 px-3 py-2 hover:border-cyan-500/20 transition-colors"
          >
            <span className="text-lg" aria-hidden>
              {ICONS[cat.id]}
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-zinc-300 truncate">{cat.label}</p>
              <div className="h-1 rounded-full bg-zinc-800 mt-1 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-violet-500 to-cyan-400 rounded-full transition-all duration-700"
                  style={{ width: `${(cat.count / max) * 100}%` }}
                />
              </div>
            </div>
            <span className="text-sm font-bold text-cyan-400 tabular-nums">{cat.count}</span>
          </div>
        ))}
      </div>
      {categories.some((c) => c.demo) && (
        <p className="text-[10px] text-zinc-600 mt-3">Demo data until scans are recorded.</p>
      )}
    </div>
  );
}
