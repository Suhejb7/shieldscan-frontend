const PAGES = [
  { id: "scan", label: "Scanner" },
  { id: "history", label: "History" },
  { id: "report", label: "Report" },
];

export function NavTabs({ page, onChange }) {
  return (
    <nav className="nav-shell" aria-label="Main navigation">
      {PAGES.map((p) => (
        <button
          key={p.id}
          type="button"
          onClick={() => onChange(p.id)}
          className={`flex-1 sm:flex-none px-5 py-2 rounded-md text-sm transition-colors ${
            page === p.id ? "nav-tab-active" : "nav-tab-inactive"
          }`}
        >
          {p.label}
        </button>
      ))}
    </nav>
  );
}
