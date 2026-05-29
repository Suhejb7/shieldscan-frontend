export function ThreatAnalytics({ trend, distribution, scans }) {
  const maxCount = Math.max(...trend.map((d) => d.count), 1);
  const totalDist = distribution.reduce((a, d) => a + d.value, 0) || 1;

  let offset = 0;
  const donutStops = distribution
    .map((d) => {
      const pct = (d.value / totalDist) * 100;
      const start = offset;
      offset += pct;
      return `${d.color} ${start}% ${offset}%`;
    })
    .join(", ");

  const topCategories = [...scans]
    .reduce((acc, s) => {
      const cat = s.scam_category || "Unknown";
      acc[cat] = (acc[cat] || 0) + 1;
      return acc;
    }, {});
  const categoryBars = Object.entries(topCategories)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  const maxCat = categoryBars[0]?.[1] || 1;

  return (
    <div className="glass-card p-0 overflow-hidden">
      <div className="px-5 py-4 border-b border-white/5">
        <h3 className="heading-display text-sm text-zinc-200">Threat analytics</h3>
        <p className="text-xs text-zinc-600 mt-0.5">Last 7 days · category breakdown</p>
      </div>

      <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Bar chart — scans over time */}
        <div>
          <p className="text-[10px] uppercase tracking-wider text-zinc-600 font-semibold mb-3">
            Scans over time
          </p>
          <div className="flex items-end justify-between gap-2 h-32">
            {trend.map((day) => (
              <div key={day.key} className="flex-1 flex flex-col items-center gap-1">
                <div className="w-full flex flex-col justify-end h-24 gap-0.5">
                  <div
                    className="w-full rounded-t bg-cyan-500/80 transition-all duration-700 chart-bar-grow"
                    style={{ height: `${(day.count / maxCount) * 100}%`, minHeight: day.count ? "4px" : "0" }}
                    title={`${day.count} scans`}
                  />
                  {day.dangerous > 0 && (
                    <div
                      className="w-full rounded-t bg-red-500/90"
                      style={{ height: `${(day.dangerous / maxCount) * 100}%`, minHeight: "2px" }}
                    />
                  )}
                </div>
                <span className="text-[10px] text-zinc-600">{day.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Donut — status distribution */}
        <div className="flex flex-col items-center">
          <p className="text-[10px] uppercase tracking-wider text-zinc-600 font-semibold mb-3 self-start">
            Risk distribution
          </p>
          <div
            className="w-28 h-28 rounded-full relative"
            style={{
              background: donutStops ? `conic-gradient(${donutStops})` : "conic-gradient(#10b981 0% 100%)",
            }}
          >
            <div className="absolute inset-3 rounded-full bg-zinc-950 flex items-center justify-center">
              <span className="text-lg font-bold text-zinc-200">{totalDist}</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 mt-4 justify-center">
            {distribution.map((d) => (
              <span key={d.label} className="flex items-center gap-1.5 text-[10px] text-zinc-500">
                <span className="w-2 h-2 rounded-full" style={{ background: d.color }} />
                {d.label} ({d.value})
              </span>
            ))}
          </div>
        </div>

        {/* Category bars */}
        {categoryBars.length > 0 && (
          <div className="md:col-span-2">
            <p className="text-[10px] uppercase tracking-wider text-zinc-600 font-semibold mb-3">
              Top threat categories
            </p>
            <div className="space-y-2">
              {categoryBars.map(([name, count]) => (
                <div key={name} className="flex items-center gap-3">
                  <span className="text-xs text-zinc-500 w-32 truncate shrink-0" title={name}>
                    {name}
                  </span>
                  <div className="flex-1 h-2 rounded-full bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 transition-all duration-700"
                      style={{ width: `${(count / maxCat) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs text-zinc-400 tabular-nums w-6">{count}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
