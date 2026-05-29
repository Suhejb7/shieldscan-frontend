/** Aggregate scan history into dashboard metrics */
export function computeScanStats(scans = []) {
  const total = scans.length;
  const dangerous = scans.filter((s) => s.status === "Dangerous").length;
  const suspicious = scans.filter((s) => s.status === "Suspicious").length;
  const safe = scans.filter((s) => s.status === "Safe").length;

  return { total, dangerous, suspicious, safe };
}

/** Group scans by day for trend chart (last 7 days) */
export function scansOverTime(scans = []) {
  const days = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    days.push({ key, label: d.toLocaleDateString(undefined, { weekday: "short" }), count: 0, dangerous: 0 });
  }

  const map = Object.fromEntries(days.map((d) => [d.key, d]));
  for (const scan of scans) {
    const key = (scan.created_at || "").slice(0, 10);
    if (map[key]) {
      map[key].count++;
      if (scan.status === "Dangerous") map[key].dangerous++;
    }
  }
  return days;
}

/** Status distribution for donut chart */
export function statusDistribution(scans = []) {
  const stats = computeScanStats(scans);
  if (stats.total === 0) {
    return [
      { label: "Safe", value: 42, color: "#10b981" },
      { label: "Suspicious", value: 28, color: "#f59e0b" },
      { label: "Dangerous", value: 15, color: "#ef4444" },
    ];
  }
  return [
    { label: "Safe", value: stats.safe, color: "#10b981" },
    { label: "Suspicious", value: stats.suspicious, color: "#f59e0b" },
    { label: "Dangerous", value: stats.dangerous, color: "#ef4444" },
  ].filter((d) => d.value > 0);
}

const CATEGORY_RULES = [
  { id: "banking", label: "Banking Scam", keywords: ["bank", "paypal", "payment", "invoice", "account verify"] },
  { id: "giveaway", label: "Fake Giveaway", keywords: ["giveaway", "winner", "prize", "free iphone", "congratulations"] },
  { id: "delivery", label: "Delivery Scam", keywords: ["delivery", "package", "dhl", "fedex", "ups", "tracking"] },
  { id: "job", label: "Job Scam", keywords: ["job", "employment", "hiring", "recruit", "salary"] },
  { id: "crypto", label: "Crypto Scam", keywords: ["crypto", "bitcoin", "wallet", "nft", "blockchain"] },
  { id: "social", label: "Social Media Scam", keywords: ["instagram", "whatsapp", "facebook", "telegram", "sms", "message"] },
];

export function mapToThreatCategories(scans = []) {
  const counts = Object.fromEntries(CATEGORY_RULES.map((c) => [c.id, 0]));

  for (const scan of scans) {
    const text = `${scan.scam_category || ""} ${scan.input_preview || ""}`.toLowerCase();
    let matched = false;
    for (const cat of CATEGORY_RULES) {
      if (cat.keywords.some((k) => text.includes(k))) {
        counts[cat.id]++;
        matched = true;
        break;
      }
    }
    if (!matched && scan.scam_category) counts.social++;
  }

  const hasData = Object.values(counts).some((v) => v > 0);
  if (!hasData) {
    return CATEGORY_RULES.map((c) => ({
      ...c,
      count: { banking: 12, giveaway: 8, delivery: 15, job: 9, crypto: 6, social: 18 }[c.id] || 5,
      demo: true,
    }));
  }

  return CATEGORY_RULES.map((c) => ({ ...c, count: counts[c.id], demo: false }));
}

export function isGeminiActive(health) {
  const explanation = health?.hybridDetection?.explanation ?? "";
  return (
    typeof explanation === "string" &&
    explanation.toLowerCase().includes("gemini") &&
    !explanation.toLowerCase().includes("set gemini")
  );
}

export const DEMO_TICKER = [
  "Suspicious URL blocked · secure-bank-login.xyz",
  "Phishing pattern detected · SMS OTP request",
  "High-risk domain flagged · crypto-airdrop.io",
  "Community report · fake delivery notice",
  "Hybrid AI analysis completed · job offer scam",
];
