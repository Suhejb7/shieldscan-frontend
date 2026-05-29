const STYLES = {
  Safe: "bg-emerald-950 text-emerald-400 ring-emerald-800",
  Suspicious: "bg-amber-950 text-amber-400 ring-amber-800",
  Dangerous: "bg-red-950 text-red-400 ring-red-800",
};

export function StatusBadge({ status }) {
  const label = status || "?";
  const c = STYLES[label] || "bg-zinc-800 text-zinc-400 ring-zinc-700";
  return (
    <span className={`inline-block text-[10px] font-bold uppercase px-2 py-0.5 rounded ring-1 ${c}`}>
      {label}
    </span>
  );
}
