export function AiStatusBadge({ health }) {
  if (!health) return null;

  const explanation = health?.hybridDetection?.explanation ?? "";
  const geminiActive =
    typeof explanation === "string" &&
    explanation.toLowerCase().includes("gemini") &&
    !explanation.toLowerCase().includes("set gemini");

  return (
    <div
      className={`flex items-center gap-2 text-xs font-medium px-2.5 py-1.5 rounded-lg border w-full ${
        geminiActive
          ? "bg-cyan-950/50 border-cyan-500/30 text-cyan-400"
          : "bg-slate-900 border-white/10 text-zinc-500"
      }`}
    >
      <span
        className={`w-2 h-2 rounded-full shrink-0 ${geminiActive ? "bg-cyan-400 animate-pulse-live" : "bg-zinc-600"}`}
      />
      <span className="truncate">{geminiActive ? "Gemini AI active" : "Rule-based mode"}</span>
    </div>
  );
}
