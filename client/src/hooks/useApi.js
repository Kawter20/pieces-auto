import { useAuth } from "../context/AuthContext";

// En dev (VITE_API_URL vide) : on garde les chemins relatifs, gérés par le proxy Vite.
// En prod (VITE_API_URL définie) : on préfixe chaque appel avec l'URL complète du backend.
const API_BASE = import.meta.env.VITE_API_URL || "";

const resolveUrl = (url) => `${API_BASE}${url}`;

export const useApi = () => {
  const { token } = useAuth();

  const authHeaders = {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
  };

  const parseJSON = async (res) => {
    const text = await res.text();
    if (!text) return {};
    try { return JSON.parse(text); } catch { return {}; }
  };

  // ─── GET — parse auto + throw si erreur ───────────────────────────────────
  const get = async (url) => {
    const res  = await fetch(resolveUrl(url), { headers: authHeaders });
    const data = await parseJSON(res);
    if (!res.ok) throw new Error(data.message || `Erreur ${res.status}`);
    return data;
  };

  // Alias pour les composants qui utilisent getAuth
  const getAuth = get;

  // ─── POST / PUT / PATCH / DELETE — retournent { ok, status, data } ────────
  // Compatible avec l'ancien code qui fait `const res = await post(...); const data = await res.json()`
  // ET avec le nouveau code qui fait `const data = await post(...)`
  const _request = async (method, url, body) => {
    const res  = await fetch(resolveUrl(url), {
      method,
      headers: authHeaders,
      ...(body !== undefined && { body: JSON.stringify(body) }),
    });
    const data = await parseJSON(res);

    // On retourne un objet qui imite Response mais avec data pré-parsé
    return {
      ok:     res.ok,
      status: res.status,
      json:   () => Promise.resolve(data), // rétrocompatibilité avec .json()
      ...data,                             // spread pour accès direct aux champs
      _data:  data,
    };
  };

  const post  = (url, body) => _request("POST",   url, body);
  const put   = (url, body) => _request("PUT",    url, body);
  const patch = (url, body) => _request("PATCH",  url, body);
  const del   = (url)       => _request("DELETE", url);

  return { get, getAuth, post, put, patch, del };
};