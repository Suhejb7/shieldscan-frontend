function scoreStyles(score) {
  if (score <= 25) return { bar: "bg-emerald-500", text: "text-emerald-400", ring: "#10b981", label: "Low risk" };
  if (score <= 59) return { bar: "bg-amber-500", text: "text-amber-400", ring: "#f59e0b", label: "Elevated" };
  return { bar: "bg-red-500", text: "text-red-400", ring: "#ef4444", label: "High risk" };
}

export function RiskScoreCard({ score = 0, status, scamCategory, scanType, gauge = false }) {
  const value = Math.max(0, Math.min(100, Number(score) || 0));
  const s = scoreStyles(value);
  const circumference = 2 * Math.PI * 36;
  const offset = circumference - (value / 100) * circumference;

  if (gauge) {
    return (
      <div className="glass-card flex items-center gap-5">
        <div className="relative w-24 h-24 shrink-0">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 88 88">
            <circle cx="44" cy="44" r="36" fill="none" stroke="#27272a" strokeWidth="6" />
            <circle
              cx="44"
              cy="44"
              r="36"
              fill="none"
              stroke={s.ring}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              className="transition-all duration-1000 ease-out gauge-spin-in"
              style={{ filter: `drop-shadow(0 0 4px ${s.ring})` }}
            />
          </svg>
          <div className={`absolute inset-0 flex flex-col items-center justify-center ${s.text}`}>
            <span className="text-2xl font-bold heading-display">{value}</span>
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] uppercase tracking-wider text-zinc-600 font-semibold">Risk score</p>
          <p className="text-lg font-semibold text-zinc-100">{status || s.label}</p>
          {scamCategory && <p className="text-sm text-zinc-500 truncate">{scamCategory}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card">
      <div className="flex items-end justify-between gap-4 mb-3">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-zinc-600 font-semibold">Risk score</p>
          <p className={`text-4xl font-bold heading-display tabular-nums ${s.text}`}>{value}</p>
        </div>
        <div className="text-right">
          {(status || s.label) && <p className="text-sm font-semibold text-zinc-200">{status || s.label}</p>}
          {scanType && <p className="text-xs text-zinc-600 capitalize mt-0.5">{scanType} scan</p>}
        </div>
      </div>
      <div className="h-2 rounded-full bg-zinc-800 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${s.bar}`}
          style={{ width: `${value}%`, boxShadow: `0 0 8px ${s.ring}` }}
        />
      </div>
      {scamCategory && (
        <p className="text-sm text-zinc-400 mt-3 truncate" title={scamCategory}>
          {scamCategory}
        </p>
      )}
    </div>
  );
}
