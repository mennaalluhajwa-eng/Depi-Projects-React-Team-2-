import { serializePreferences } from "./preferences";

// VITE_API_URL can be the backend origin or the origin ending in /api.
export function resolveApiBase(rawUrl = import.meta.env?.VITE_API_URL) {
  const configured = typeof rawUrl === "string" ? rawUrl.trim().replace(/\/+$/, "") : "";
  return configured ? (configured.endsWith("/api") ? configured : `${configured}/api`) : "";
}

export const API_BASE = resolveApiBase();

export class ApiError extends Error {
  constructor(message, { status = 0, code = "API_ERROR", data = null } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.data = data;
  }
}

export async function request(path, { headers, accessToken, body, ...options } = {}) {
  if (!API_BASE) {
    throw new ApiError("Backend API is not configured. Set VITE_API_URL to connect.", {
      status: 0,
      code: "API_NOT_CONFIGURED",
    });
  }

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      body,
      headers: {
        Accept: "application/json",
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        ...headers,
      },
    });
  } catch (error) {
    if (error?.name === "TimeoutError" || error?.name === "AbortError") throw error;
    throw new ApiError("Could not reach the Clarity Studio server. Check your connection and try again.", {
      status: 0,
      code: "NETWORK_ERROR",
    });
  }

  const data = await res.json().catch(() => null);
  return { ok: res.ok, status: res.status, data };
}

function unwrapEnvelope(result, fallbackMessage) {
  const { ok, status, data } = result;
  if (!ok || data?.success !== true) {
    const message =
      (typeof data?.message === "string" && data.message.trim()) ||
      fallbackMessage;
    throw new ApiError(message, {
      status,
      code: status === 401 || status === 403 ? "UNAUTHORIZED" : "REQUEST_FAILED",
      data,
    });
  }
  return data.data;
}

export async function registerUser({ name, email, password, preferences }) {
  const payload = {
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password,
    ...(preferences ? { preferences: serializePreferences(preferences) } : {}),
  };
  const result = await request("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return unwrapEnvelope(result, "Could not create your account. Please check your details and try again.");
}

export async function loginUser({ email, password }) {
  const payload = {
    email: email.trim().toLowerCase(),
    password,
  };
  const result = await request("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return unwrapEnvelope(result, "Invalid email or password.");
}

export async function getMe(accessToken) {
  const result = await request("/me", {
    method: "GET",
    accessToken,
  });
  return unwrapEnvelope(result, "Your session has expired. Please log in again.");
}

export async function getPreferences(accessToken) {
  const result = await request("/preferences", {
    method: "GET",
    accessToken,
  });
  return unwrapEnvelope(result, "Could not load your saved preferences.");
}

export async function updatePreferences(accessToken, preferences) {
  const result = await request("/preferences", {
    method: "PUT",
    accessToken,
    body: JSON.stringify(serializePreferences(preferences)),
  });
  return unwrapEnvelope(result, "Could not save your preferences.");
}

export async function resetPreferences(accessToken) {
  const result = await request("/preferences/reset", {
    method: "POST",
    accessToken,
  });
  return unwrapEnvelope(result, "Could not reset your saved preferences.");
}

// Public endpoint: works for guests and registered users without an Authorization header.
export async function runAiAction(payload, signal) {
  const result = await request("/ai", {
    method: "POST",
    body: JSON.stringify(payload),
    signal,
  });
  return unwrapEnvelope(result, "Clarity AI could not process your request right now.");
}

// Public endpoint: must not send an Authorization header.
export async function extractUrl(url, signal) {
  return request("/documents/extract-url", {
    method: "POST",
    body: JSON.stringify({ url }),
    signal,
  });
}
