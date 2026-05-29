export function AiProtectionPanel({ health, geminiActive }) {
  const checks = health?.checks || {};
  const dbOk = checks.database === true;
  const analyzerOk = checks.analyzer !== false;

  const rows = [
    {
      label: "AI explanations",
      active: geminiActive,
      detail: geminiActive ? "Gemini connected" : "Rule-based fallback",
    },
    {
      label: "Hybrid detection",
      active: true,
      detail: (health?.hybridDetection?.tagline || "Rules + AI pipeline").slice(0, 55) + (health?.hybridDetection?.tagline?.length > 55 ? "…" : ""),
    },
    {
      label: "Gemini API",
      active: geminiActive,
      detail: geminiActive ? "Configured" : "Set GEMINI_API_KEY in backend",
    },
    {
      label: "Database",
      active: dbOk,
      detail: dbOk ? "SQLite connected" : checks.database_error || "Unavailable",
    },
    {
      label: "Analyzer engine",
      active: analyzerOk,
      detail: analyzerOk ? "Online" : "Offline",
    },
    {
      label: "API status",
      active: health?.status === "ok",
      detail: health?.service || "PhishGuard",
    },
  ];

  return (
    <div className="glass-card border-cyan-500/20">
      <div className="flex items-center gap-2 mb-4">
        <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse-live" />
        <h3 className="heading-display text-sm text-zinc-200">AI protection status</h3>
      </div>
      <ul className="space-y-3">
        {rows.map((row) => (
          <li key={row.label} className="flex items-start gap-3">
            <span
              className={`mt-1 w-2 h-2 rounded-full shrink-0 ${
                row.active ? "bg-emerald-400 shadow-emerald-glow-sm" : "bg-zinc-600"
              }`}
            />
            <div className="min-w-0">
              <p className="text-sm font-medium text-zinc-300">{row.label}</p>
              <p className="text-xs text-zinc-600 truncate">{row.detail}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
