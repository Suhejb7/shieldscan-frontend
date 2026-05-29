export function ScanModeTabs({ mode, onChange }) {
  const tabs = [
    { id: "url", label: "URL" },
    { id: "message", label: "Message" },
  ];

  return (
    <div className="inline-flex rounded-lg border border-zinc-700 p-0.5 mb-4 bg-zinc-950">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
            className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-colors ${
            mode === tab.id
              ? "bg-cyan-500/15 text-cyan-400 border border-cyan-500/30"
              : "text-zinc-600 hover:text-zinc-400"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
