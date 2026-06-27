// Base URL : Render en production, localhost en développement
export const BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// URL du serveur (sans /api)
export const SERVER_URL = BASE_URL.replace("/api", "");

// Construit l'URL complète d'une image
export const getImageUrl = (path) => {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  return `${SERVER_URL}${path}`;
};

console.log("BASE_URL =", BASE_URL);

const getToken = () => localStorage.getItem("token");

const buildHeaders = (withAuth = false) => {
  const headers = {
    "Content-Type": "application/json",
  };

  if (withAuth) {
    const token = getToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  return headers;
};

const handleResponse = async (res) => {
  const text = await res.text();

  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = {};
  }

  if (!res.ok) {
    throw new Error(data.message || `Erreur ${res.status}`);
  }

  return data;
};

export const api = {
  get: (endpoint) =>
    fetch(`${BASE_URL}${endpoint}`, {
      headers: buildHeaders(),
    }).then(handleResponse),

  getAuth: (endpoint) =>
    fetch(`${BASE_URL}${endpoint}`, {
      headers: buildHeaders(true),
    }).then(handleResponse),

  post: (endpoint, body) =>
    fetch(`${BASE_URL}${endpoint}`, {
      method: "POST",
      headers: buildHeaders(true),
      body: JSON.stringify(body),
    }).then(handleResponse),

  put: (endpoint, body) =>
    fetch(`${BASE_URL}${endpoint}`, {
      method: "PUT",
      headers: buildHeaders(true),
      body: JSON.stringify(body),
    }).then(handleResponse),

  patch: (endpoint, body) =>
    fetch(`${BASE_URL}${endpoint}`, {
      method: "PATCH",
      headers: buildHeaders(true),
      body: JSON.stringify(body),
    }).then(handleResponse),

  delete: (endpoint) =>
    fetch(`${BASE_URL}${endpoint}`, {
      method: "DELETE",
      headers: buildHeaders(true),
    }).then(handleResponse),
};