import { Sidebar, MobileNav } from "./Sidebar";
import { BRAND } from "../config/brand";
import { isGeminiActive } from "../lib/dashboardStats";

const PAGE_TITLES = {
  dashboard: { title: "Command Center", subtitle: "AI threat intelligence overview" },
  scan: { title: "Threat Scanner", subtitle: "Analyze URLs, messages, and email files" },
  history: { title: "Scan History", subtitle: "Review your last 40 analyses" },
  report: { title: "Report a Scam", subtitle: "Help protect others in the community" },
};

export function Layout({ children, page, onPageChange, health }) {
  const meta = PAGE_TITLES[page] || PAGE_TITLES.dashboard;
  const aiOn = isGeminiActive(health);

  return (
    <div className="min-h-screen cyber-grid-bg flex">
      <Sidebar page={page} onChange={onPageChange} health={health} />

      <div className="flex-1 flex flex-col min-h-screen min-w-0 pb-16 lg:pb-0">
        <header className="sticky top-0 z-40 border-b border-white/5 bg-slate-950/80 backdrop-blur-xl px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="lg:hidden heading-display text-lg bg-gradient-to-r from-cyan-400 to-violet-400 bg-clip-text text-transparent">
                {BRAND.name}
              </div>
              <div className="hidden lg:block">
                <h1 className="heading-display text-xl text-zinc-100">{meta.title}</h1>
                <p className="text-sm text-zinc-500 mt-0.5">{meta.subtitle}</p>
              </div>
              <div className="lg:hidden">
                <p className="heading-display text-sm text-zinc-200">{meta.title}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span
                className={`hidden sm:inline-flex items-center gap-1.5 text-[10px] font-bold uppercase px-2.5 py-1 rounded-full border ${
                  aiOn
                    ? "border-cyan-500/30 text-cyan-400 bg-cyan-500/10"
                    : "border-zinc-700 text-zinc-500"
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${aiOn ? "bg-cyan-400 animate-pulse-live" : "bg-zinc-600"}`} />
                {aiOn ? "AI Active" : "Rules Mode"}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 py-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>

      <MobileNav page={page} onChange={onPageChange} />
    </div>
  );
}
