export function ScanningOverlay({ active, label = "Analyzing…" }) {
  if (!active) return null;

  const lines = [
    "> Initializing hybrid engine…",
    "> Running rule-based checks…",
    "> Analyzing patterns…",
  ];

  return (
    <div className="flex flex-col items-center justify-center py-12 gap-5">
      <div className="w-full max-w-sm rounded-lg border border-cyan-500/20 bg-slate-950/80 p-4 font-mono text-left">
        {lines.map((line, i) => (
          <p
            key={i}
            className="terminal-scan-line animate-fade-in"
            style={{ animationDelay: `${i * 400}ms` }}
          >
            {line}
            {i === lines.length - 1 && <span className="animate-pulse"> _</span>}
          </p>
        ))}
      </div>
      <p className="text-sm text-cyan-400/80">{label}</p>
      <div className="w-48 h-1 bg-slate-800 rounded-full overflow-hidden">
        <div className="h-full w-1/3 bg-gradient-to-r from-cyan-500 to-violet-500 rounded-full animate-scan-bar" />
      </div>
    </div>
  );
}
