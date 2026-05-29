export function ReasonsList({ reasons }) {
  if (!reasons?.length) return null;
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-4">
      <p className="text-[10px] uppercase tracking-wider text-zinc-600 font-semibold mb-2">Flags</p>
      <ul className="text-sm text-zinc-400 space-y-1.5">
        {reasons.map((r, i) => (
          <li key={i} className="flex gap-2">
            <span className="text-red-500">×</span>
            {r}
          </li>
        ))}
      </ul>
    </div>
  );
}
