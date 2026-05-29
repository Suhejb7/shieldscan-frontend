const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost/phishguard-backend").replace(
  /\/$/,
  ""
);

function endpoint(path) {
  return `${API_BASE}${path.startsWith("/") ? path : `/${path}`}`;
}

async function parseJsonResponse(res) {
  const responseText = await res.text();

  if (!responseText || responseText.trim() === "") {
    throw new Error("Backend returned an empty response. Please check the backend.");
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

function connectionError() {
  return new Error(
    `Connection failed. Make sure the PHP backend is running at ${API_BASE}`
  );
}

async function apiFetch(path, options = {}) {
  try {
    const res = await fetch(endpoint(path), options);

    if (!res.ok) {
      let data;
      try {
        data = await parseJsonResponse(res);
      } catch {
        throw new Error(`HTTP ${res.status}: Server error`);
      }
      throw new Error(data.error || `HTTP ${res.status}: Request failed`);
    }

    return parseJsonResponse(res);
  } catch (err) {
    if (err.message.includes("Failed to fetch") || err.message.includes("NetworkError")) {
      throw connectionError();
    }
    throw err;
  }
}

/** POST /scan.php — URL or message text scan */
export async function scanText(text, scanType = "url") {
  return apiFetch("/scan.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, scanType }),
  });
}

/** POST /scan.php — .msg file upload (unchanged) */
export async function scanFile(file) {
  try {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch(endpoint("/scan.php"), {
      method: "POST",
      body: formData,
    });

    const responseText = await res.text();

    if (!res.ok) {
      try {
        const errorData = JSON.parse(responseText);
        if (errorData.error) throw new Error(errorData.error);
      } catch (parseErr) {
        if (parseErr.message && !parseErr.message.includes("JSON")) throw parseErr;
      }
      throw new Error(responseText || `HTTP ${res.status}: Server error`);
    }

    if (!responseText || responseText.trim() === "") {
      throw new Error("Backend returned an empty response. Please check the backend.");
    }

    try {
      return JSON.parse(responseText);
    } catch {
      console.error("Backend response (not JSON):", responseText);
      throw new Error(
        `Backend did not return valid JSON. Response: ${responseText.substring(0, 200)}`
      );
    }
  } catch (err) {
    if (err.message.includes("Failed to fetch") || err.message.includes("NetworkError")) {
      throw connectionError();
    }
    if (
      err.message.includes("UTF-8") ||
      err.message.includes("encoding") ||
      err.message.includes("Malformed")
    ) {
      throw new Error(
        "File encoding issue. The backend cannot process the .msg file. Please check backend encoding support."
      );
    }
    throw err;
  }
}

/** GET /health.php */
export async function fetchHealth() {
  const res = await fetch(endpoint("/health.php"));
  return parseJsonResponse(res);
}

/** GET /history.php?limit=40 */
export async function fetchHistory(limit = 40) {
  return apiFetch(`/history.php?limit=${limit}`);
}

/** GET /report.php?limit=N — recent community reports */
export async function fetchReports(limit = 20) {
  return apiFetch(`/report.php?limit=${limit}`);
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
