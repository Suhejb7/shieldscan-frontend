const CARDS = [
  {
    key: "total",
    label: "Total Scans",
    icon: "◉",
    gradient: "from-cyan-500/20 to-blue-600/10",
    glow: "shadow-cyan-glow",
    border: "border-cyan-500/30",
    text: "text-cyan-400",
  },
  {
    key: "dangerous",
    label: "Dangerous",
    icon: "⚠",
    gradient: "from-red-500/20 to-rose-600/10",
    glow: "shadow-red-glow",
    border: "border-red-500/30",
    text: "text-red-400",
  },
  {
    key: "suspicious",
    label: "Suspicious",
    icon: "◈",
    gradient: "from-amber-500/20 to-orange-600/10",
    glow: "shadow-amber-glow",
    border: "border-amber-500/30",
    text: "text-amber-400",
  },
  {
    key: "safe",
    label: "Safe Scans",
    icon: "✓",
    gradient: "from-emerald-500/20 to-green-600/10",
    glow: "shadow-emerald-glow",
    border: "border-emerald-500/30",
    text: "text-emerald-400",
  },
  {
    key: "reports",
    label: "Community Reports",
    icon: "⚑",
    gradient: "from-violet-500/20 to-purple-600/10",
    glow: "shadow-violet-glow",
    border: "border-violet-500/30",
    text: "text-violet-400",
  },
];

export function ThreatOverviewCards({ stats }) {
  const values = {
    total: stats.total,
    dangerous: stats.dangerous,
    suspicious: stats.suspicious,
    safe: stats.safe,
    reports: stats.reports ?? 0,
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 md:gap-4">
      {CARDS.map((card, i) => (
        <div
          key={card.key}
          className={`glass-card-hover bg-gradient-to-br ${card.gradient} ${card.border} ${card.glow} animate-stagger-in`}
          style={{ animationDelay: `${i * 80}ms` }}
        >
          <div className="flex items-start justify-between">
            <span className={`text-2xl ${card.text} opacity-90`} aria-hidden>
              {card.icon}
            </span>
            <span className={`text-2xl md:text-3xl font-bold heading-display tabular-nums ${card.text}`}>
              {values[card.key]}
            </span>
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mt-3">
            {card.label}
          </p>
        </div>
      ))}
    </div>
  );
}
