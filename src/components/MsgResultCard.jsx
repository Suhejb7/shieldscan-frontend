import { ScanResultPanel } from "./ScanResultPanel";
import { ReasonsList } from "./ReasonsList";

export function MsgResultCard({ result }) {
  if (!result) return null;

  const row = (label, val) =>
    val ? (
      <div className="grid grid-cols-[80px_1fr] gap-2 py-2 border-b border-zinc-800/80 text-sm last:border-0">
        <span className="text-zinc-600">{label}</span>
        <span className="text-zinc-300 break-all">{val}</span>
      </div>
    ) : null;

  return (
    <div className="space-y-4">
      <ScanResultPanel result={result} />

      {(result.from || result.subject) && (
        <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-4">
          <p className="text-[10px] uppercase tracking-wider text-zinc-600 font-semibold mb-2">
            Email metadata
          </p>
          {row("From", result.from)}
          {row("To", result.to)}
          {row("Subject", result.subject)}
          {row("Date", result.date)}
        </div>
      )}

      {result.attachments?.length > 0 && (
        <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-4">
          <p className="text-[10px] uppercase tracking-wider text-zinc-600 font-semibold mb-2">
            Attachments
          </p>
          <ul className="text-sm text-zinc-400 space-y-1">
            {result.attachments.map((a, i) => (
              <li key={i}>• {a.name || a}</li>
            ))}
          </ul>
        </div>
      )}

      {result.reasons?.length > 0 && !result.suspiciousIndicators?.length && (
        <ReasonsList reasons={result.reasons} />
      )}
    </div>
  );
}
