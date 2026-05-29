const STYLES = {
  High: "text-red-400 bg-red-950 ring-red-900",
  Medium: "text-amber-400 bg-amber-950 ring-amber-900",
  Low: "text-emerald-400 bg-emerald-950 ring-emerald-900",
};

export function RiskBadge({ level }) {
  const c = STYLES[level] || STYLES.Low;
  return (
    <span className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded ring-1 ${c}`}>
      {level || "Low"}
    </span>
  );
}
