// Base URL : variable d'env en prod, proxy Vite en dev
const BASE_URL = "https://pieces-auto-2.onrender.com/api";

console.log("BASE_URL =", BASE_URL);

const getToken = () => localStorage.getItem("token");

const buildHeaders = (withAuth = false) => {
  const headers = { "Content-Type": "application/json" };
  if (withAuth) {
    const token = getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
};

const handleResponse = async (res) => {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `Erreur ${res.status}`);
  return data;
};

export const api = {
  get:    (endpoint)       => fetch(`${BASE_URL}${endpoint}`,                                           { headers: buildHeaders() }).then(handleResponse),
  getAuth:(endpoint)       => fetch(`${BASE_URL}${endpoint}`,                                           { headers: buildHeaders(true) }).then(handleResponse),
  post:   (endpoint, body) => fetch(`${BASE_URL}${endpoint}`, { method: "POST",   headers: buildHeaders(true),  body: JSON.stringify(body) }).then(handleResponse),
  put:    (endpoint, body) => fetch(`${BASE_URL}${endpoint}`, { method: "PUT",    headers: buildHeaders(true),  body: JSON.stringify(body) }).then(handleResponse),
  patch:  (endpoint, body) => fetch(`${BASE_URL}${endpoint}`, { method: "PATCH",  headers: buildHeaders(true),  body: JSON.stringify(body) }).then(handleResponse),
  delete: (endpoint)       => fetch(`${BASE_URL}${endpoint}`, { method: "DELETE", headers: buildHeaders(true) }).then(handleResponse),
};
