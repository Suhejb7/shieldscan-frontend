export function IndicatorsList({ indicators, reasons }) {
  const items =
    indicators?.length > 0
      ? indicators
      : (reasons || []).map((r) => ({ label: r, detail: r }));

  if (!items.length) return null;

  return (
    <div>
      <p className="text-[10px] uppercase tracking-wider text-zinc-600 font-semibold mb-2">
        Indicators ({items.length})
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {items.map((item, i) => (
          <div key={i} className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2.5 text-sm">
            <p className="text-zinc-200 font-medium truncate">{item.label || "Flag"}</p>
            {item.detail && item.detail !== item.label && (
              <p className="text-xs text-zinc-600 mt-0.5 line-clamp-2">{item.detail}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
