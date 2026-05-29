const input = document.getElementById("input");
const scanBtn = document.getElementById("scanBtn");
const statusEl = document.getElementById("status");
const resultEl = document.getElementById("result");

const API_URL = "http://localhost/phishguard-backend/scan.php";

function looksLikeUrl(text) {
  if (/^https?:\/\//i.test(text)) return true;
  try {
    const withProtocol = text.includes("://") ? text : `https://${text}`;
    const u = new URL(withProtocol);
    return Boolean(u.hostname && u.hostname.includes("."));
  } catch {
    return false;
  }
}

function resolveStatusType(data) {
  const status = data.status;
  if (status === "Safe" || status === "Low") return "safe";
  if (status === "Suspicious" || status === "Medium") return "suspicious";
  if (status === "Dangerous" || status === "High") return "dangerous";

  const risk = data.riskLevel;
  if (risk === "High") return "dangerous";
  if (risk === "Medium") return "suspicious";
  return "safe";
}

function resolveStatusLabel(data) {
  if (data.status) {
    const score =
      data.riskScore != null ? ` (${data.riskScore}/100)` : "";
    return `${data.status}${score}`;
  }
  if (data.riskLevel) {
    return `Risk level: ${data.riskLevel}${
      data.riskScore != null ? ` (${data.riskScore}/100)` : ""
    }`;
  }
  return "Scan complete";
}

async function detectCurrentTabUrl() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.url) return;
    const url = tab.url;
    if (url.startsWith("http://") || url.startsWith("https://")) {
      input.value = url;
    }
  } catch (err) {
    console.error("Error detecting tab URL:", err);
  }
}

detectCurrentTabUrl();

function setStatus(text, type) {
  statusEl.textContent = text || "";
  statusEl.className = "status" + (type ? " status-" + type : "");
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

scanBtn.addEventListener("click", async () => {
  const text = input.value.trim();
  if (!text) {
    setStatus("Please paste a link or message first.", "error");
    resultEl.innerHTML = "";
    return;
  }

  const scanType = looksLikeUrl(text) ? "url" : "message";

  scanBtn.disabled = true;
  setStatus("Scanning...", "");
  resultEl.innerHTML = "";

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, scanType }),
    });

    const json = await res.json();

    if (!json.success) {
      setStatus(json.error || "Scan failed.", "error");
      return;
    }

    const data = json.data;
    const levelType = resolveStatusType(data);

    setStatus(resolveStatusLabel(data), levelType);

    let html = "";

    if (data.detectedUrl) {
      html += `<p><strong>Detected URL</strong><br><span class="mono">${escapeHtml(
        data.detectedUrl
      )}</span></p>`;
    }

    if (data.domain) {
      html += `<p><strong>Domain</strong> ${escapeHtml(data.domain)}${
        data.tld ? ` (${escapeHtml(data.tld)})` : ""
      }</p>`;
    }

    const category = data.scamCategory || data.category;
    if (category) {
      html += `<p><strong>Category</strong> ${escapeHtml(category)}</p>`;
    }

    if (data.explanation) {
      html += `<p><strong>Analysis</strong> ${escapeHtml(data.explanation)}</p>`;
    }

    const reasons = data.reasons;
    if (reasons?.length) {
      html += "<p><strong>Why this might be risky</strong></p><ul>";
      for (const r of reasons) {
        html += `<li>${escapeHtml(r)}</li>`;
      }
      html += "</ul>";
    }

    if (data.recommendation) {
      html += `<p><strong>Recommendation</strong> ${escapeHtml(
        data.recommendation
      )}</p>`;
    }

    const tips = data.tips;
    if (tips?.length) {
      html += "<p><strong>What you should do</strong></p><ul>";
      for (const t of tips) {
        html += `<li>${escapeHtml(t)}</li>`;
      }
      html += "</ul>";
    }

    resultEl.innerHTML = html;
  } catch (err) {
    console.error("Scan error:", err);
    setStatus("Network error while contacting ShieldScan.", "error");
  } finally {
    scanBtn.disabled = false;
  }
});
