import { useEffect, useState } from "react";
import { fetchHistory, fetchReports } from "../lib/api";
import {
  computeScanStats,
  scansOverTime,
  statusDistribution,
  mapToThreatCategories,
  isGeminiActive,
  DEMO_TICKER,
} from "../lib/dashboardStats";
import { LiveThreatTicker } from "../components/dashboard/LiveThreatTicker";
import { ThreatOverviewCards } from "../components/dashboard/ThreatOverviewCards";
import { ThreatAnalytics } from "../components/dashboard/ThreatAnalytics";
import { RecentThreatsFeed } from "../components/dashboard/RecentThreatsFeed";
import { AiProtectionPanel } from "../components/dashboard/AiProtectionPanel";
import { ThreatCategoryGrid } from "../components/dashboard/ThreatCategoryGrid";
import { ThreatLevelGauge } from "../components/dashboard/ThreatLevelGauge";
import { LoadingSpinner } from "../components/LoadingSpinner";

export function DashboardPage({ health, onNavigate }) {
  const [scans, setScans] = useState([]);
  const [reportCount, setReportCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [histRes, repRes] = await Promise.allSettled([
          fetchHistory(40),
          fetchReports(20),
        ]);
        if (cancelled) return;

        if (histRes.status === "fulfilled" && histRes.value.success) {
          setScans(histRes.value.data?.scans || []);
        } else if (histRes.status === "rejected") {
          setError(histRes.reason?.message || "Could not load scan history.");
        } else {
          setError(histRes.value?.error || "Could not load scan history.");
        }

        if (repRes.status === "fulfilled" && repRes.value.success) {
          setReportCount(repRes.value.data?.count ?? repRes.value.data?.reports?.length ?? 0);
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const stats = computeScanStats(scans);
  const trend = scansOverTime(scans);
  const distribution = statusDistribution(scans);
  const categories = mapToThreatCategories(scans);
  const avgRisk =
    scans.length > 0
      ? Math.round(scans.reduce((a, s) => a + (s.risk_score || 0), 0) / scans.length)
      : 34;

  const tickerItems =
    scans.length > 0
      ? scans.slice(0, 8).map((s) => {
          const preview = (s.input_preview || "Unknown").slice(0, 48);
          return `${s.status} · ${preview}${preview.length >= 48 ? "…" : ""}`;
        })
      : DEMO_TICKER;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3 text-zinc-500">
        <LoadingSpinner />
        <p className="text-sm">Loading threat intelligence…</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <LiveThreatTicker items={tickerItems} />

      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400/80 mb-1">
            Threat intelligence
          </p>
          <h2 className="heading-display text-2xl md:text-3xl text-zinc-50">
            Security Dashboard
          </h2>
          <p className="text-sm text-zinc-500 mt-1">
            Real-time overview · hybrid AI + rule-based detection
          </p>
        </div>
        <button type="button" onClick={() => onNavigate?.("scan")} className="btn-primary shrink-0">
          New threat scan →
        </button>
      </div>

      {error && scans.length === 0 && (
        <div className="alert-error">{error} Showing demo analytics.</div>
      )}

      <ThreatOverviewCards stats={{ ...stats, reports: reportCount }} />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <ThreatAnalytics trend={trend} distribution={distribution} scans={scans} />
          <RecentThreatsFeed scans={scans.slice(0, 10)} onViewAll={() => onNavigate?.("history")} />
        </div>
        <div className="space-y-6">
          <ThreatLevelGauge score={avgRisk} label="Avg. risk score" />
          <AiProtectionPanel health={health} geminiActive={isGeminiActive(health)} />
          <ThreatCategoryGrid categories={categories} />
        </div>
      </div>
    </div>
  );
}
