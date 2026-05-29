export function HybridBanner({ hybridDetection, aiEnhanced, explanationSource }) {
  const tagline =
    hybridDetection?.tagline ||
    "Rule-based security checks plus optional AI explanations.";

  const isAi =
    aiEnhanced === true ||
    explanationSource === "gemini" ||
    hybridDetection?.explanationSource === "gemini";

  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-4 h-full">
      <p className="text-[10px] uppercase tracking-wider text-zinc-600 font-semibold mb-2">Detection</p>
      <p className="text-sm text-zinc-300 leading-relaxed">{tagline}</p>
      <p className="text-xs text-zinc-600 mt-2">
        Explanation: <span className={isAi ? "text-emerald-400" : ""}>{isAi ? "Gemini" : "Rules"}</span>
      </p>
    </div>
  );
}
