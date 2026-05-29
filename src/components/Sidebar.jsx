import { BrandLogo } from "./BrandLogo";
import { AiStatusBadge } from "./AiStatusBadge";
import { BRAND } from "../config/brand";

const NAV = [
  { id: "dashboard", label: "Dashboard", desc: "Overview", icon: "▣" },
  { id: "scan", label: "Scanner", desc: "Analyze", icon: "⌁" },
  { id: "history", label: "History", desc: "Past scans", icon: "◷" },
  { id: "report", label: "Report", desc: "Community", icon: "⚠" },
];

export function Sidebar({ page, onChange, health }) {
  return (
    <aside className="hidden lg:flex flex-col w-[252px] shrink-0 border-r border-white/5 bg-slate-950/90 backdrop-blur-xl h-screen sticky top-0">
      <div className="p-5 border-b border-white/5">
        <div className="flex items-center gap-3">
          <BrandLogo className="w-10 h-10" />
          <div className="min-w-0">
            <p className="heading-display text-base bg-gradient-to-r from-cyan-400 to-violet-400 bg-clip-text text-transparent truncate">
              {BRAND.name}
            </p>
            <p className="text-[10px] text-zinc-600 truncate">AI Threat Platform</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1" aria-label="Main">
        {NAV.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            className={`nav-item ${page === item.id ? "nav-item-active" : "nav-item-inactive"}`}
          >
            <span className="text-base w-6 text-center opacity-80" aria-hidden>
              {item.icon}
            </span>
            <span className="text-left min-w-0">
              <span className="block truncate">{item.label}</span>
              <span className="block text-[10px] font-normal opacity-60 truncate">{item.desc}</span>
            </span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-white/5 space-y-2">
        <AiStatusBadge health={health} />
        <p className="text-[10px] text-zinc-600 leading-relaxed">{BRAND.tagline}</p>
      </div>
    </aside>
  );
}

export function MobileNav({ page, onChange }) {
  return (
    <nav
      className="lg:hidden fixed bottom-0 inset-x-0 z-50 flex border-t border-white/10 bg-slate-950/95 backdrop-blur-xl"
      aria-label="Mobile navigation"
    >
      {NAV.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onChange(item.id)}
          className={`flex-1 flex flex-col items-center gap-0.5 py-2 text-[9px] font-medium transition-colors ${
            page === item.id ? "text-cyan-400" : "text-zinc-600"
          }`}
        >
          <span className="text-sm">{item.icon}</span>
          {item.label}
        </button>
      ))}
    </nav>
  );
}
