/**
 * API base from Vite env — host only, no trailing slash, never fetch the root URL (403 on InfinityFree).
 * Example: VITE_API_URL=https://shieldscan.infinityfree.me
 */
function getApiBase() {
  const raw = (import.meta.env.VITE_API_URL || "http://localhost/phishguard-backend").trim();
  let base = raw.replace(/\/+$/, "");
  // Allow accidental full endpoint URLs in .env — strip back to host base
  base = base.replace(/\/(health|scan|history|report)\.php$/i, "");
  return base;
}

const API_BASE = getApiBase();

/** Explicit PHP endpoints — never use the root domain for requests */
export const ENDPOINTS = {
  health: `${API_BASE}/health.php`,
  scan: `${API_BASE}/scan.php`,
  history: `${API_BASE}/history.php`,
  report: `${API_BASE}/report.php`,
};

let backendReachable = false;

function isNetworkError(err) {
  return (
    err instanceof TypeError &&
    (/failed to fetch/i.test(err.message) ||
      /networkerror/i.test(err.message) ||
      /load failed/i.test(err.message) ||
      /network request failed/i.test(err.message))
  );
}

function isHtmlResponse(text) {
  const t = text.trim().toLowerCase();
  return t.startsWith("<!doctype") || t.startsWith("<html");
}

async function readResponseBody(res) {
  const responseText = await res.text();

  if (!responseText || responseText.trim() === "") {
    throw new Error("Empty response from server.");
  }

  if (isHtmlResponse(responseText)) {
    throw new Error(
      "Server returned HTML instead of JSON (often a hosting security page). Open the API URL directly in your browser, then retry."
    );
  }

  try {
    return JSON.parse(responseText);
  } catch {
    console.error("Non-JSON response:", responseText.slice(0, 300));
    throw new Error(`Invalid JSON from server (HTTP ${res.status}).`);
  }
}

function networkErrorMessage(url, context) {
  if (backendReachable) {
    return `${context}: connection error while calling ${url}. Retry in a moment.`;
  }
  return `${context}: unable to load ${url}. Check VITE_API_URL and your network.`;
}

async function requestJson(url, options = {}, context = "Request") {
  try {
    const res = await fetch(url, options);
    const data = await readResponseBody(res);

    if (!res.ok) {
      throw new Error(data?.error || `${context} failed (HTTP ${res.status}).`);
    }

    return data;
  } catch (err) {
    if (isNetworkError(err)) {
      throw new Error(networkErrorMessage(url, context));
    }
    throw err;
  }
}

/**
 * Health check — GET health.php only (never GET the site root).
 * @returns {{ reachable: boolean, online: boolean, data: object|null, error: string|null }}
 */
export async function checkBackendConnection() {
  const url = ENDPOINTS.health;

  try {
    const res = await fetch(url, { method: "GET", mode: "cors" });
    const data = await readResponseBody(res);

    if (!res.ok) {
      backendReachable = false;
      return {
        reachable: false,
        online: false,
        data: null,
        error: data?.error || `Health check failed (HTTP ${res.status}).`,
      };
    }

    const online = data?.status === "ok";
    backendReachable = online || res.ok;

    return {
      reachable: true,
      online,
      data,
      error: online ? null : "Health endpoint responded but status is not ok.",
    };
  } catch (err) {
    backendReachable = false;
    const message = isNetworkError(err)
      ? networkErrorMessage(url, "Health check")
      : err.message || "Health check failed.";
    return { reachable: false, online: false, data: null, error: message };
  }
}

/** GET /health.php */
export async function fetchHealth() {
  const result = await checkBackendConnection();
  if (!result.reachable || !result.data) {
    throw new Error(result.error || "Health check failed.");
  }
  return result.data;
}

/** POST /scan.php — URL or message */
export async function scanText(text, scanType = "url") {
  return requestJson(
    ENDPOINTS.scan,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, scanType }),
    },
    "Scan"
  );
}

/** POST /scan.php — .msg file */
export async function scanFile(file) {
  const url = ENDPOINTS.scan;

  try {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch(url, { method: "POST", body: formData, mode: "cors" });
    const data = await readResponseBody(res);

    if (!res.ok) {
      throw new Error(data?.error || `Scan failed (HTTP ${res.status}).`);
    }

    return data;
  } catch (err) {
    if (isNetworkError(err)) {
      throw new Error(networkErrorMessage(url, "File scan"));
    }
    if (
      err.message?.includes("UTF-8") ||
      err.message?.includes("encoding") ||
      err.message?.includes("Malformed")
    ) {
      throw new Error(
        "File encoding issue. The backend cannot process the .msg file."
      );
    }
    throw err;
  }
}

/** GET /history.php */
export async function fetchHistory(limit = 40) {
  return requestJson(
    `${ENDPOINTS.history}?limit=${encodeURIComponent(limit)}`,
    { method: "GET", mode: "cors" },
    "History"
  );
}

/** GET /report.php — list recent reports */
export async function fetchReports(limit = 20) {
  return requestJson(
    `${ENDPOINTS.report}?limit=${encodeURIComponent(limit)}`,
    { method: "GET", mode: "cors" },
    "Reports"
  );
}

/** POST /report.php — submit report */
export async function submitReport({ type, content, description }) {
  return requestJson(
    ENDPOINTS.report,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, content, description }),
    },
    "Report"
  );
}

export { API_BASE };
