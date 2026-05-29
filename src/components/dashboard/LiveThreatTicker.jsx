export function LiveThreatTicker({ items = [] }) {
  const doubled = [...items, ...items];

  return (
    <div className="glass-card overflow-hidden py-2 -mx-1 px-0 border-cyan-500/20">
      <div className="flex items-center gap-3">
        <span className="shrink-0 flex items-center gap-1.5 pl-4 text-[10px] font-bold uppercase tracking-wider text-red-400">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse-live" />
          Live
        </span>
        <div className="flex-1 overflow-hidden">
          <div className="ticker-track flex gap-8 whitespace-nowrap text-xs text-zinc-400">
            {doubled.map((item, i) => (
              <span key={i} className="inline-flex items-center gap-2">
                <span className="text-cyan-500/60">▸</span>
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
