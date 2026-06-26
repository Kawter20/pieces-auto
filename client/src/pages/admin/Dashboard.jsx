import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useApi } from "../../hooks/useApi";

const STATUS_LABELS = {
  en_attente:     { label: "En attente",     color: "text-[var(--color-muted)]"   },
  en_preparation: { label: "En préparation", color: "text-[var(--color-accent-2)]"   },
  expediee:       { label: "Expédiée",       color: "text-[var(--color-accent)]"   },
  livree:         { label: "Livrée",         color: "text-emerald-400" },
  annulee:        { label: "Annulée",        color: "text-[var(--color-muted)]"   },
};

const StatCard = ({ label, value, sub, accent = "var(--color-accent)" }) => (
  <div className="bg-[var(--color-surface)] border border-[var(--color-border)] p-6 flex flex-col gap-2">
    <p className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider">{label}</p>
    <p className="font-display text-4xl" style={{ color: accent }}>{value}</p>
    {sub && <p className="font-mono text-[10px] text-[var(--color-muted)]">{sub}</p>}
  </div>
);

const Dashboard = () => {
  const { get } = useApi();

  const [orders,  setOrders]  = useState([]);
  const [parts,   setParts]   = useState({ total: 0 });
  const [brands,  setBrands]  = useState([]);
  const [msgs,    setMsgs]    = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      get("/api/orders/admin/orders?limit=8"),
      get("/api/parts?limit=1"),
      get("/api/brands"),
      get("/api/messages/admin/messages"),
    ]).then(([o, p, b, m]) => {
      setOrders(o.orders  || []);
      setParts({ total: o.pagination?.total || 0, partsTotal: p.pagination?.total || 0 });
      setBrands(b.brands  || []);
      setMsgs(m.conversations || []);
    }).catch(() => {})
      .finally(() => setLoading(false));
  }, []); // eslint-disable-line

  const unread = msgs.reduce((s, c) => s + (c.unreadCount || 0), 0);
  const totalRevenue = orders
    .filter((o) => o.status === "livree")
    .reduce((s, o) => s + (o.total || 0), 0);

  const ADMIN_LINKS = [
    { to: "/admin/brands",     label: "Marques"    },
    { to: "/admin/models",     label: "Modèles"    },
    { to: "/admin/categories", label: "Catégories" },
    { to: "/admin/parts",      label: "Pièces"     },
    { to: "/admin/orders",     label: "Commandes"  },
    { to: "/admin/messages",   label: "Messages"   },
  ];

  return (
    <main className="flex-1">
      <section className="border-b border-[var(--color-border)] bg-[var(--color-bg)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-6 h-px bg-[var(--color-accent)]" />
            <span className="font-mono text-xs text-[var(--color-accent)] uppercase tracking-widest">Administration</span>
          </div>
          <h1 className="font-display text-4xl uppercase tracking-tight text-[var(--color-text)]">Dashboard</h1>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex flex-col gap-10">

        {/* ── Stats ─────────────────────────────────────────────── */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1,2,3,4].map(i => <div key={i} className="h-28 bg-[var(--color-surface)] animate-pulse" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard label="Commandes"      value={orders.length}          sub="8 dernières"           accent="var(--color-accent)" />
            <StatCard label="Pièces actives" value={parts.partsTotal || "—"} sub="dans le catalogue"    accent="var(--color-accent-2)" />
            <StatCard label="Marques"        value={brands.length}          sub="référencées"           accent="var(--color-text)" />
            <StatCard label="Messages non lus" value={unread}               sub="en attente de réponse" accent={unread > 0 ? "var(--color-accent)" : "var(--color-muted)"} />
          </div>
        )}

        {/* ── Navigation admin ──────────────────────────────────── */}
        <div>
          <p className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider mb-4">Sections</p>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            {ADMIN_LINKS.map(({ to, label }) => (
              <Link key={to} to={to}
                className="bg-[var(--color-surface)] border border-[var(--color-border)] hover:border-[var(--color-accent)] px-4 py-3 font-display text-xs uppercase tracking-widest text-[var(--color-muted)] hover:text-[var(--color-accent)] text-center transition-colors">
                {label}
              </Link>
            ))}
          </div>
        </div>

        {/* ── Dernières commandes ───────────────────────────────── */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <p className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider">Dernières commandes</p>
            <Link to="/admin/orders" className="font-mono text-xs text-[var(--color-accent)] hover:underline">Toutes →</Link>
          </div>

          {loading ? (
            <div className="flex flex-col gap-2">
              {[1,2,3].map(i => <div key={i} className="h-14 bg-[var(--color-surface)] animate-pulse" />)}
            </div>
          ) : orders.length === 0 ? (
            <div className="border border-dashed border-[var(--color-border)] py-10 text-center">
              <p className="text-[var(--color-muted)] font-mono text-sm">Aucune commande.</p>
            </div>
          ) : (
            <div className="bg-[var(--color-surface)] border border-[var(--color-border)] overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-[var(--color-border)]">
                    {["ID", "Client", "Total", "Statut", "Date"].map((h) => (
                      <th key={h} className="px-4 py-3 font-mono text-[10px] text-[var(--color-muted)] uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => {
                    const s = STATUS_LABELS[o.status] || STATUS_LABELS.en_attente;
                    return (
                      <tr key={o._id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-bg)] transition-colors">
                        <td className="px-4 py-3 font-mono text-[10px] text-[var(--color-border)] max-w-[80px] truncate">{o._id}</td>
                        <td className="px-4 py-3 text-[var(--color-text)] text-xs">{o.user?.firstName} {o.user?.lastName}</td>
                        <td className="px-4 py-3 font-display text-sm text-[var(--color-accent)]">{o.total?.toLocaleString("fr-DZ")} DA</td>
                        <td className={`px-4 py-3 font-mono text-[10px] uppercase tracking-wider ${s.color}`}>{s.label}</td>
                        <td className="px-4 py-3 font-mono text-[10px] text-[var(--color-muted)]">
                          {new Date(o.createdAt).toLocaleDateString("fr-DZ")}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </main>
  );
};

export default Dashboard;
