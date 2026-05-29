import { useEffect, useState } from "react";
import { fetchHistory } from "../lib/api";
import { StatusBadge } from "../components/StatusBadge";
import { LoadingSpinner } from "../components/LoadingSpinner";

function formatDate(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString(undefined, { dateStyle: "short", timeStyle: "short" });
  } catch {
    return iso;
  }
}

function scanTypeLabel(type) {
  return { url: "URL", message: "Message", email: "Email" }[type] || type || "—";
}

export function HistoryPage() {
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchHistory(40);
        if (!cancelled) {
          if (data.success && data.data?.scans) setScans(data.data.scans);
          else setError(data.error || "Could not load history.");
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="animate-fade-in">
      {loading && (
        <div className="flex justify-center py-20 gap-2 text-zinc-500">
          <LoadingSpinner />
          Loading…
        </div>
      )}

      {error && <div className="alert-error mb-4">{error}</div>}

      {!loading && !error && scans.length === 0 && (
        <div className="rounded-xl border border-dashed border-zinc-700 py-16 text-center text-zinc-600">
          No scans recorded yet.
        </div>
      )}

      {!loading && !error && scans.length > 0 && (
        <div className="rounded-xl border border-white/10 overflow-hidden glass-card p-0">
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Preview</th>
                  <th>Score</th>
                  <th>Status</th>
                  <th>Category</th>
                </tr>
              </thead>
              <tbody>
                {scans.map((scan) => (
                  <tr key={scan.id}>
                    <td className="text-zinc-500 whitespace-nowrap font-mono text-xs">
                      {formatDate(scan.created_at)}
                    </td>
                    <td>
                      <span className="text-xs font-medium text-cyan-400/90">
                        {scanTypeLabel(scan.scan_type)}
                      </span>
                    </td>
                    <td className="max-w-[200px] truncate text-zinc-300" title={scan.input_preview}>
                      {scan.input_preview || "—"}
                    </td>
                    <td>
                      <span className="font-semibold text-zinc-200 tabular-nums">
                        {scan.risk_score ?? 0}
                      </span>
                      <span className="text-zinc-600 text-xs">/100</span>
                    </td>
                    <td>
                      <StatusBadge status={scan.status} />
                    </td>
                    <td className="max-w-[140px] truncate text-xs" title={scan.scam_category}>
                      {scan.scam_category || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
