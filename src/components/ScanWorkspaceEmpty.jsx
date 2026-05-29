const STEPS = [
  { n: "1", title: "Paste content", desc: "URL, message text, or upload a .msg file" },
  { n: "2", title: "Run analysis", desc: "Hybrid rules + optional AI explanation" },
  { n: "3", title: "Review report", desc: "Score, indicators, and recommendations" },
];

export function ScanWorkspaceEmpty() {
  return (
    <div className="flex flex-col items-center justify-center flex-1 py-10 px-4 text-center">
      <div className="w-16 h-16 rounded-2xl border-2 border-dashed border-zinc-700 flex items-center justify-center mb-6">
        <span className="text-2xl text-zinc-600">⌁</span>
      </div>
      <h3 className="heading-display text-lg text-zinc-300">Awaiting scan</h3>
      <p className="text-sm text-zinc-600 mt-1 max-w-xs mb-8">
        Your threat report will appear here after you analyze content on the left.
      </p>
      <ol className="w-full max-w-sm space-y-3 text-left">
        {STEPS.map((s) => (
          <li key={s.n} className="flex gap-3 items-start">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400 text-xs font-bold border border-emerald-500/30">
              {s.n}
            </span>
            <div>
              <p className="text-sm font-medium text-zinc-300">{s.title}</p>
              <p className="text-xs text-zinc-600">{s.desc}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
