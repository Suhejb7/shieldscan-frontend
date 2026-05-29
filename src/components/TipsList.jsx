export function TipsList({ tips }) {
  if (!tips || tips.length === 0) return null;

  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
      <p className="text-[10px] uppercase tracking-wider text-zinc-600 font-semibold mb-2">Tips</p>
      <ul className="space-y-1.5">
        {tips.map((tip, i) => (
          <li key={i} className="text-sm text-zinc-400 flex gap-2">
            <span className="text-emerald-500 shrink-0">—</span>
            {tip}
          </li>
        ))}
      </ul>
    </div>
  );
}
