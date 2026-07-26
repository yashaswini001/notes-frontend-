// Thin wrapper around the backend API. Every endpoint from the Postman
// collection lives here so components never build URLs or headers by hand.

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

const TOKEN_KEY = "notes_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}
export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}
export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

// A friendly error we can show directly in the UI.
export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(path, { method = "GET", body, form, auth = true } = {}) {
  const headers = {};
  const token = getToken();
  if (auth && token) headers["Authorization"] = `Bearer ${token}`;

  let payload;
  if (form) {
    headers["Content-Type"] = "application/x-www-form-urlencoded";
    payload = new URLSearchParams(form).toString();
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, { method, headers, body: payload });
  } catch {
    throw new ApiError("Can't reach the server. Is the backend running?", 0);
  }

  if (res.status === 204) return null;

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const detail =
      (data && (typeof data.detail === "string" ? data.detail : JSON.stringify(data.detail))) ||
      "Something went wrong.";
    throw new ApiError(detail, res.status);
  }
  return data;
}

export const api = {
  // ---- Auth ----
  register: (payload) =>
    request("/api/auth/register", { method: "POST", body: payload, auth: false }),

  // Backend uses an OAuth2 password form: email is sent as `username`.
  login: (email, password) =>
    request("/api/auth/login", {
      method: "POST",
      form: { username: email, password },
      auth: false,
    }),

  me: () => request("/api/auth/me"),

  // ---- Workspaces ----
  listWorkspaces: () => request("/api/workspaces"),
  createWorkspace: (payload) =>
    request("/api/workspaces", { method: "POST", body: payload }),
  invite: (workspaceId, email) =>
    request(`/api/workspaces/${workspaceId}/invite`, {
      method: "POST",
      body: { email },
    }),

  // ---- Notes ----
  createNote: (workspaceId, payload) =>
    request(`/api/workspaces/${workspaceId}/notes`, { method: "POST", body: payload }),

  listWorkspaceNotes: (workspaceId, { tags, matchAll } = {}) =>
    request(`/api/workspaces/${workspaceId}/notes${tagQuery(tags, matchAll)}`),

  listAllNotes: ({ tags, matchAll } = {}) =>
    request(`/api/notes${tagQuery(tags, matchAll)}`),

  getNote: (noteId) => request(`/api/notes/${noteId}`),
  updateNote: (noteId, payload) =>
    request(`/api/notes/${noteId}`, { method: "PUT", body: payload }),
  deleteNote: (noteId) => request(`/api/notes/${noteId}`, { method: "DELETE" }),
  getVersions: (noteId) => request(`/api/notes/${noteId}/versions`),

  // ---- Search ----
  search: (q) => request(`/api/search/notes?q=${encodeURIComponent(q)}`),
};

function tagQuery(tags, matchAll) {
  const params = new URLSearchParams();
  if (tags && tags.length) params.set("tags", tags.join(","));
  if (matchAll) params.set("match_all", "true");
  const s = params.toString();
  return s ? `?${s}` : "";
}
