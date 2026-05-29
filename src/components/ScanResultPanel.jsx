import { RiskScoreCard } from "./RiskScoreCard";
import { StatusBadge } from "./StatusBadge";
import { RiskBadge } from "./RiskBadge";
import { HybridBanner } from "./HybridBanner";
import { RecommendationBox } from "./RecommendationBox";
import { IndicatorsList } from "./IndicatorsList";
import { TipsList } from "./TipsList";

export function ScanResultPanel({ result }) {
  if (!result) return null;

  const shortenUrl = (url) => {
    if (!url) return "";
    return url.length > 55 ? url.substring(0, 52) + "..." : url;
  };

  const category = result.scamCategory || result.category || "—";
  const displayStatus = result.status || result.riskLevel;

  return (
    <div className="result-shell animate-fade-in space-y-4">
      <div className="flex flex-wrap gap-2">
        <StatusBadge status={displayStatus} />
        {result.riskLevel && <RiskBadge level={result.riskLevel} />}
        {result.aiEnhanced && (
          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-emerald-950 border border-emerald-800 text-emerald-400">
            AI
          </span>
        )}
      </div>

      <RiskScoreCard
        score={result.riskScore}
        status={result.status}
        scamCategory={category}
        scanType={result.scanType}
        gauge
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <HybridBanner
          hybridDetection={result.hybridDetection}
          aiEnhanced={result.aiEnhanced}
          explanationSource={result.explanationSource}
        />
        <RecommendationBox
          recommendation={result.recommendation}
          explanation={result.explanation}
          ruleBasedExplanation={result.ruleBasedExplanation}
          explanationSource={result.explanationSource}
        />
      </div>

      <IndicatorsList indicators={result.suspiciousIndicators} reasons={result.reasons} />

      {result.detectedUrl && (
        <div className="rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3">
          <p className="text-[10px] uppercase tracking-wider text-zinc-600 font-semibold mb-1">URL</p>
          <a
            href={result.detectedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-emerald-400 hover:underline break-all font-mono"
          >
            {shortenUrl(result.detectedUrl)}
          </a>
        </div>
      )}

      <TipsList tips={result.tips} />
    </div>
  );
}
