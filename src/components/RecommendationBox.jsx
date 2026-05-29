export function RecommendationBox({
  recommendation,
  explanation,
  ruleBasedExplanation,
  explanationSource,
}) {
  const mainText = explanation || ruleBasedExplanation;
  if (!recommendation && !mainText) return null;

  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-4 h-full flex flex-col gap-3">
      {recommendation && (
        <div>
          <p className="text-[10px] uppercase tracking-wider text-emerald-600 font-semibold mb-1">
            Action
          </p>
          <p className="text-sm text-zinc-200 leading-relaxed">{recommendation}</p>
        </div>
      )}
      {mainText && (
        <div className={recommendation ? "pt-3 border-t border-zinc-800" : ""}>
          <p className="text-[10px] uppercase tracking-wider text-zinc-600 font-semibold mb-1">
            Analysis {explanationSource === "gemini" ? "· AI" : ""}
          </p>
          <p className="text-sm text-zinc-400 leading-relaxed">{mainText}</p>
        </div>
      )}
    </div>
  );
}
