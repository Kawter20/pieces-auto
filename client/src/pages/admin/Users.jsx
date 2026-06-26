import { useState, useEffect } from "react";
import { useApi } from "../../hooks/useApi";

const AdminUsers = () => {
  const { get, patch } = useApi();

  const [users,      setUsers]      = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [page,       setPage]       = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total,      setTotal]      = useState(0);
  const [search,     setSearch]     = useState("");
  const [activeSearch, setActiveSearch] = useState(""); // ← search validé
  const [toggling,   setToggling]   = useState(null);

  const load = (p = 1, q = activeSearch) => {
    setLoading(true);
    const params = new URLSearchParams({ page: p, limit: 15, ...(q && { search: q }) });
    get(`/api/admin/users?${params}`)
      .then((d) => {
        setUsers(d.users || []);
        setTotalPages(d.pagination?.totalPages || 1);
        setTotal(d.pagination?.total || 0);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(1, ""); }, []); // eslint-disable-line
  useEffect(() => { load(page, activeSearch); }, [page, activeSearch]); // eslint-disable-line

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setActiveSearch(search); // ← déclenche le useEffect
  };

  const handleToggle = async (id) => {
    setToggling(id);
    try {
      const data = await patch(`/api/admin/users/${id}/status`).then((r) => r.json());
      setUsers((prev) =>
        prev.map((u) => u._id === id ? { ...u, active: data.user.active } : u)
      );
    } catch {}
    finally { setToggling(null); }
  };

  return (
    <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-10 flex flex-col gap-8">

      <div>
        <span className="font-mono text-xs text-[var(--color-accent)] uppercase tracking-widest">Admin</span>
        <h1 className="font-display text-3xl uppercase tracking-tight text-[var(--color-text)] mt-1">
          Clients
        </h1>
      </div>

      <form onSubmit={handleSearch} className="flex gap-0 max-w-md">
        <input
          type="text" value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Nom, email, téléphone…"
          className="flex-1 bg-[var(--color-surface)] border border-[var(--color-border)] focus:border-[var(--color-accent)] outline-none px-4 py-2.5 text-[var(--color-text)] placeholder-[var(--color-muted)] text-sm transition-colors"
        />
        <button type="submit"
          className="bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white font-mono text-xs px-5 uppercase tracking-wider transition-colors">
          Chercher
        </button>
      </form>

      {!loading && (
        <p className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider -mt-4">
          {total} client{total > 1 ? "s" : ""}
        </p>
      )}

      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] overflow-x-auto">
        {loading ? (
          <div className="flex flex-col gap-0">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-14 border-b border-[var(--color-border)] animate-pulse bg-[var(--color-surface)]" />
            ))}
          </div>
        ) : users.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-[var(--color-muted)] font-mono text-sm">Aucun client trouvé.</p>
          </div>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[var(--color-border)]">
                {["Nom", "Email", "Téléphone", "Inscription", "Statut", "Action"].map((h) => (
                  <th key={h} className="px-4 py-3 font-mono text-[10px] text-[var(--color-muted)] uppercase tracking-wider whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id}
                  className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-bg)] transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 bg-[var(--color-border)] flex items-center justify-center font-display text-xs text-[var(--color-accent)] uppercase shrink-0">
                        {user.firstName?.[0]}{user.lastName?.[0]}
                      </span>
                      <span className="text-[var(--color-text)] text-sm whitespace-nowrap">
                        {user.firstName} {user.lastName}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-[var(--color-muted)] max-w-[200px] truncate">
                    {user.email}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-[var(--color-muted)] whitespace-nowrap">
                    {user.phone || "—"}
                  </td>
                  <td className="px-4 py-3 font-mono text-[10px] text-[var(--color-muted)] whitespace-nowrap">
                    {new Date(user.createdAt).toLocaleDateString("fr-DZ", {
                      day: "2-digit", month: "short", year: "numeric",
                    })}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 border ${
                      user.active !== false
                        ? "text-emerald-400 border-emerald-400/30 bg-emerald-400/5"
                        : "text-[var(--color-muted)] border-[var(--color-border)]"
                    }`}>
                      {user.active !== false ? "Actif" : "Inactif"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleToggle(user._id)}
                      disabled={toggling === user._id}
                      className={`font-mono text-xs uppercase tracking-wider hover:underline disabled:opacity-40 transition-colors ${
                        user.active !== false ? "text-[var(--color-accent)]" : "text-[var(--color-accent-2)]"
                      }`}
                    >
                      {toggling === user._id
                        ? "…"
                        : user.active !== false ? "Désactiver" : "Activer"
                      }
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex gap-2 justify-center">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button key={p} onClick={() => setPage(p)}
              className={`w-9 h-9 font-mono text-xs transition-colors ${
                p === page
                  ? "bg-[var(--color-accent)] text-white"
                  : "bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-text)]"
              }`}>
              {p}
            </button>
          ))}
        </div>
      )}

    </main>
  );
};

export default AdminUsers;