/**
 * API configuration via Vite env (host only, no trailing slash).
 * Never request the site root — use explicit .php endpoints only.
 */
function getApiBase() {
  const raw = (import.meta.env.VITE_API_URL || "http://localhost/phishguard-backend").trim();
  let base = raw.replace(/\/+$/, "");
  base = base.replace(/\/(health|scan|history|report)\.php$/i, "");
  return base;
}

const API_BASE = getApiBase();

export const ENDPOINTS = {
  health: `${API_BASE}/health.php`,
  scan: `${API_BASE}/scan.php`,
  history: `${API_BASE}/history.php`,
  report: `${API_BASE}/report.php`,
};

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

/**
 * Perform fetch and parse JSON. Throws only for network failures or non-JSON bodies.
 * Does NOT throw based on HTTP status — callers handle success/error fields in JSON.
 */
async function fetchJson(url, options) {
  let res;
  try {
    res = await fetch(url, { mode: "cors", ...options });
  } catch (err) {
    if (isNetworkError(err)) {
      const net = new Error("Network error: unable to complete the request.");
      net.cause = err;
      throw net;
    }
    throw err;
  }

  const responseText = await res.text();

  if (!responseText || responseText.trim() === "") {
    throw new Error(`Empty response (HTTP ${res.status}).`);
  }

  if (isHtmlResponse(responseText)) {
    throw new Error(
      "Server returned HTML instead of JSON (often a hosting security page)."
    );
  }

  let data;
  try {
    data = JSON.parse(responseText);
  } catch {
    console.error("Non-JSON response:", responseText.slice(0, 300));
    throw new Error(`Invalid JSON (HTTP ${res.status}).`);
  }

  return { res, data };
}

/**
 * Connection check — GET health.php ONLY. Never GET scan.php or the site root.
 */
export async function checkBackendConnection() {
  const url = ENDPOINTS.health;

  try {
    const { res, data } = await fetchJson(url, { method: "GET" });

    const online = data?.status === "ok";
    return {
      reachable: true,
      online,
      data,
      error: online ? null : "Health endpoint responded but status is not ok.",
    };
  } catch (err) {
    if (isNetworkError(err) || err.message?.startsWith("Network error:")) {
      return {
        reachable: false,
        online: false,
        data: null,
        error: "Network error: could not reach health.php.",
      };
    }
    return {
      reachable: false,
      online: false,
      data: null,
      error: err.message || "Health check failed.",
    };
  }
}

export async function fetchHealth() {
  const result = await checkBackendConnection();
  if (!result.reachable || !result.data) {
    throw new Error(result.error || "Health check failed.");
  }
  return result.data;
}

/**
 * POST scan.php with JSON body. Never uses GET.
 * Returns parsed JSON as-is (including success:false from the API).
 */
export async function scanText(text, scanType = "url") {
  try {
    const { data } = await fetchJson(ENDPOINTS.scan, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, scanType }),
    });
    return data;
  } catch (err) {
    if (isNetworkError(err) || err.message?.startsWith("Network error:")) {
      throw new Error("Network error: scan request failed.");
    }
    throw err;
  }
}

/** POST scan.php — multipart file upload */
export async function scanFile(file) {
  try {
    const formData = new FormData();
    formData.append("file", file);

    const { data } = await fetchJson(ENDPOINTS.scan, {
      method: "POST",
      body: formData,
    });
    return data;
  } catch (err) {
    if (isNetworkError(err) || err.message?.startsWith("Network error:")) {
      throw new Error("Network error: file scan request failed.");
    }
    if (
      err.message?.includes("UTF-8") ||
      err.message?.includes("encoding") ||
      err.message?.includes("Malformed")
    ) {
      throw new Error("File encoding issue. The backend cannot process the .msg file.");
    }
    throw err;
  }
}

/** GET history.php */
export async function fetchHistory(limit = 40) {
  try {
    const { res, data } = await fetchJson(
      `${ENDPOINTS.history}?limit=${encodeURIComponent(limit)}`,
      { method: "GET" }
    );

    if (!res.ok) {
      throw new Error(data?.error || `History request failed (HTTP ${res.status}).`);
    }
    return data;
  } catch (err) {
    if (isNetworkError(err) || err.message?.startsWith("Network error:")) {
      throw new Error("Network error: could not load history.");
    }
    throw err;
  }
}

/** GET report.php — list recent reports */
export async function fetchReports(limit = 20) {
  try {
    const { res, data } = await fetchJson(
      `${ENDPOINTS.report}?limit=${encodeURIComponent(limit)}`,
      { method: "GET" }
    );

    if (!res.ok) {
      throw new Error(data?.error || `Reports request failed (HTTP ${res.status}).`);
    }
    return data;
  } catch (err) {
    if (isNetworkError(err) || err.message?.startsWith("Network error:")) {
      throw new Error("Network error: could not load reports.");
    }
    throw err;
  }
}

/** POST report.php */
export async function submitReport({ type, content, description }) {
  try {
    const { res, data } = await fetchJson(ENDPOINTS.report, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, content, description }),
    });

    if (!res.ok) {
      throw new Error(data?.error || `Report submit failed (HTTP ${res.status}).`);
    }
    return data;
  } catch (err) {
    if (isNetworkError(err) || err.message?.startsWith("Network error:")) {
      throw new Error("Network error: could not submit report.");
    }
    throw err;
  }
}

export { API_BASE };
