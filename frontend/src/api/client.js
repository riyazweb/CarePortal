const rawOrigin = (import.meta.env.VITE_API_BASE_URL || "").trim().replace(/\/$/, "");
const API_ORIGIN = rawOrigin
  ? rawOrigin.startsWith("http://") || rawOrigin.startsWith("https://")
    ? rawOrigin
    : `https://${rawOrigin}`
  : "";
const API_BASE = `${API_ORIGIN}/api`;

export function getStoredAuth() {
  try {
    const raw = localStorage.getItem("careportal_auth");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredAuth(data) {
  if (!data) {
    localStorage.removeItem("careportal_auth");
  } else {
    localStorage.setItem("careportal_auth", JSON.stringify(data));
  }
}

function extractErrorMessage(payload, fallback = "Something went wrong.") {
  if (!payload) return fallback;
  if (typeof payload.message === "string" && payload.message.trim()) {
    if (payload.errors && typeof payload.errors === "object" && !Array.isArray(payload.errors)) {
      const firstKey = Object.keys(payload.errors).find((k) => k !== "detail");
      if (firstKey) {
        const val = payload.errors[firstKey];
        const msg = Array.isArray(val) ? val[0] : val;
        if (typeof msg === "string" && msg.trim()) {
          return firstKey === "non_field_errors" ? msg : `${firstKey}: ${msg}`;
        }
      }
    }
    return payload.message;
  }
  if (typeof payload.detail === "string") return payload.detail;
  return fallback;
}

export async function apiRequest(path, options = {}) {
  const auth = getStoredAuth();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (auth?.access && !options.skipAuth) {
    headers.Authorization = `Bearer ${auth.access}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return null;
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const error = new Error(extractErrorMessage(data, `Request failed (${response.status})`));
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}
