const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost/phishguard-backend").replace(
  /\/$/,
  ""
);

/** Set when GET /health.php succeeds — used to avoid false "backend offline" on scan errors */
let backendReachable = false;

function endpoint(path) {
  return `${API_BASE}${path.startsWith("/") ? path : `/${path}`}`;
}

function isNetworkError(err) {
  if (!(err instanceof TypeError)) return false;
  const msg = err.message || "";
  return (
    msg === "Failed to fetch" ||
    msg.includes("NetworkError") ||
    msg.includes("Load failed") ||
    msg.includes("Network request failed")
  );
}

async function readResponseBody(res) {
  const responseText = await res.text();

  if (!responseText || responseText.trim() === "") {
    throw new Error("Backend returned an empty response.");
  }

  try {
    return JSON.parse(responseText);
  } catch {
    console.error("Backend response (not JSON):", responseText);
    throw new Error(
      `Backend did not return valid JSON. Response: ${responseText.substring(0, 200)}`
    );
  }
}

function mapNetworkError(action) {
  if (backendReachable) {
    return new Error(
      `${action} failed due to a network or browser error. The API at ${API_BASE} is reachable (health check OK) — please retry.`
    );
  }
  return new Error(
    `Cannot reach the API at ${API_BASE}. Confirm VITE_API_URL and that GET /health.php is online.`
  );
}

async function apiFetch(path, options = {}) {
  try {
    const res = await fetch(endpoint(path), options);
    const data = await readResponseBody(res);

    if (!res.ok) {
      throw new Error(data?.error || `HTTP ${res.status}: Request failed`);
    }

    return data;
  } catch (err) {
    if (isNetworkError(err)) {
      throw mapNetworkError(`Request to ${path}`);
    }
    throw err;
  }
}

/**
 * Backend connectivity check — GET /health.php only (never probes scan.php).
 * @returns {{ reachable: boolean, online: boolean, data: object|null, error: string|null }}
 */
export async function checkBackendConnection() {
  try {
    const res = await fetch(endpoint("/health.php"), {
      method: "GET",
      headers: { Accept: "application/json" },
    });

    const data = await readResponseBody(res);

    if (!res.ok) {
      backendReachable = false;
      return {
        reachable: false,
        online: false,
        data: null,
        error: data?.error || `Health check failed (HTTP ${res.status})`,
      };
    }

    backendReachable = true;
    return {
      reachable: true,
      online: data?.status === "ok",
      data,
      error: null,
    };
  } catch (err) {
    backendReachable = false;
    if (isNetworkError(err)) {
      return {
        reachable: false,
        online: false,
        data: null,
        error: `Cannot reach ${API_BASE}/health.php`,
      };
    }
    return {
      reachable: false,
      online: false,
      data: null,
      error: err.message || "Health check failed",
    };
  }
}

/** GET /health.php — returns health payload when the backend is reachable */
export async function fetchHealth() {
  const result = await checkBackendConnection();
  if (!result.reachable || !result.data) {
    throw new Error(result.error || "Backend health check failed");
  }
  return result.data;
}

/** POST /scan.php — URL or message text scan */
export async function scanText(text, scanType = "url") {
  return apiFetch("/scan.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, scanType }),
  });
}

/** POST /scan.php — .msg file upload */
export async function scanFile(file) {
  try {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch(endpoint("/scan.php"), {
      method: "POST",
      body: formData,
    });

    const data = await readResponseBody(res);

    if (!res.ok) {
      throw new Error(data?.error || `HTTP ${res.status}: Scan failed`);
    }

    return data;
  } catch (err) {
    if (isNetworkError(err)) {
      throw mapNetworkError("File scan");
    }
    if (
      err.message?.includes("UTF-8") ||
      err.message?.includes("encoding") ||
      err.message?.includes("Malformed")
    ) {
      throw new Error(
        "File encoding issue. The backend cannot process the .msg file. Please check backend encoding support."
      );
    }
    throw err;
  }
}

/** GET /history.php?limit=40 */
export async function fetchHistory(limit = 40) {
  return apiFetch(`/history.php?limit=${limit}`, { method: "GET" });
}

/** GET /report.php?limit=N — recent community reports */
export async function fetchReports(limit = 20) {
  return apiFetch(`/report.php?limit=${limit}`, { method: "GET" });
}

/** POST /report.php */
export async function submitReport({ type, content, description }) {
  return apiFetch("/report.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type, content, description }),
  });
}

export { API_BASE };
