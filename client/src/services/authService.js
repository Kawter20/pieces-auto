import { apiUrl } from "./apiBase";

const BASE = "/api/auth";

// ── login ─────────────────────────────────────────────────────────────────────
export const login = async ({ email, password }) => {
  const res = await fetch(apiUrl(`${BASE}/login`), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Erreur de connexion.");
  return data; // { token, user }
};

// ── register ──────────────────────────────────────────────────────────────────
export const register = async ({ firstName, lastName, email, phone, password }) => {
  const res = await fetch(apiUrl(`${BASE}/register`), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ firstName, lastName, email, phone, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Erreur d'inscription.");
  return data; // { token, user }
};

// ── logout ────────────────────────────────────────────────────────────────────
export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

// ── getMe ─────────────────────────────────────────────────────────────────────
export const getMe = async () => {
  const token = localStorage.getItem("token");
  if (!token) return null;
  const res = await fetch(apiUrl(`${BASE}/me`), {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.user;
};