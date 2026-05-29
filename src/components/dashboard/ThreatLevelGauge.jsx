export function ThreatLevelGauge({ score = 0, label = "Threat level" }) {
  const value = Math.max(0, Math.min(100, Number(score) || 0));
  const circumference = 2 * Math.PI * 52;
  const offset = circumference - (value / 100) * circumference;

  const color =
    value <= 25 ? "#10b981" : value <= 59 ? "#f59e0b" : "#ef4444";
  const glow =
    value <= 25 ? "shadow-emerald-glow" : value <= 59 ? "shadow-amber-glow" : "shadow-red-glow";

  return (
    <div className={`glass-card flex flex-col items-center py-6 ${glow}`}>
      <p className="text-[10px] uppercase tracking-wider text-zinc-600 font-semibold mb-4">{label}</p>
      <div className="relative w-36 h-36">
        <svg className="w-full h-full -rotate-90 gauge-spin-in" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="52" fill="none" stroke="#27272a" strokeWidth="8" />
          <circle
            cx="60"
            cy="60"
            r="52"
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="gauge-ring transition-all duration-1000 ease-out"
            style={{ filter: `drop-shadow(0 0 6px ${color})` }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-bold heading-display tabular-nums" style={{ color }}>
            {value}
          </span>
          <span className="text-[10px] text-zinc-600">/ 100</span>
        </div>
      </div>
      <p className="text-xs text-zinc-500 mt-4 text-center px-4">
        {value <= 25 ? "Low overall threat activity" : value <= 59 ? "Moderate threat activity" : "High threat activity"}
      </p>
    </div>
  );
}
