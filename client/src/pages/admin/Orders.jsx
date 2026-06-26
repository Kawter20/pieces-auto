import { useState, useEffect } from "react";
import { useApi } from "../../hooks/useApi";

const STATUS_OPTIONS = ["en_attente","en_preparation","expediee","livree","annulee"];
const STATUS_STYLES = {
  en_attente:     { label:"En attente",     color:"text-[var(--color-muted)]"   },
  en_preparation: { label:"En préparation", color:"text-[var(--color-accent-2)]"   },
  expediee:       { label:"Expédiée",       color:"text-[var(--color-accent)]"   },
  livree:         { label:"Livrée",         color:"text-emerald-400" },
  annulee:        { label:"Annulée",        color:"text-[var(--color-muted)]"   },
};

const AdminOrders = () => {
  const { get, patch } = useApi();
  const [orders,     setOrders]     = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [page,       setPage]       = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filterStatus, setFilterStatus] = useState("");
  const [expanded,   setExpanded]   = useState(null);

  const load = (p = 1) => {
    setLoading(true);
    const q = new URLSearchParams({ page: p, limit: 15, ...(filterStatus && { status: filterStatus }) });
    get(`/api/orders/admin/orders?${q}`)
      .then((d) => { setOrders(d.orders || []); setTotalPages(d.pagination?.totalPages || 1); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(1); }, [filterStatus]); // eslint-disable-line
  useEffect(() => { load(page); }, [page]);       // eslint-disable-line

  const updateStatus = async (id, status) => {
    const res  = await patch(`/api/orders/admin/orders/${id}/status`, { status });
    const data = await res.json();
    if (!res.ok) { alert(data.message); return; }
    setOrders((prev) => prev.map((o) => o._id === id ? { ...o, status: data.order.status, paymentStatus: data.order.paymentStatus } : o));
  };

  return (
    <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-10 flex flex-col gap-8">
      <div>
        <span className="font-mono text-xs text-[var(--color-accent)] uppercase tracking-widest">Admin</span>
        <h1 className="font-display text-3xl uppercase tracking-tight text-[var(--color-text)] mt-1">Commandes</h1>
      </div>

      {/* Filtre statut */}
      <div className="flex gap-2 flex-wrap">
        <button onClick={() => setFilterStatus("")}
          className={`px-4 py-1.5 font-display text-xs uppercase tracking-widest transition-colors ${!filterStatus ? "bg-[var(--color-accent)] text-white" : "bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-muted)] hover:text-[var(--color-text)]"}`}>
          Toutes
        </button>
        {STATUS_OPTIONS.map((s) => (
          <button key={s} onClick={() => setFilterStatus(s)}
            className={`px-4 py-1.5 font-display text-xs uppercase tracking-widest transition-colors ${filterStatus === s ? "bg-[var(--color-accent)] text-white" : "bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-muted)] hover:text-[var(--color-text)]"}`}>
            {STATUS_STYLES[s].label}
          </button>
        ))}
      </div>

      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] overflow-x-auto">
        {loading ? <div className="h-40 animate-pulse" /> : orders.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-[var(--color-muted)] font-mono text-sm">Aucune commande.</p>
          </div>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[var(--color-border)]">
                {["Client","Total","Livraison","Paiement","Statut","Changer statut","Date","Détail"].map(h => (
                  <th key={h} className="px-4 py-3 font-mono text-[10px] text-[var(--color-muted)] uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => {
                const s = STATUS_STYLES[o.status] || STATUS_STYLES.en_attente;
                return (
                  <>
                    <tr key={o._id} className="border-b border-[var(--color-border)] hover:bg-[var(--color-bg)] transition-colors">
                      <td className="px-4 py-3 text-[var(--color-text)] text-xs whitespace-nowrap">{o.user?.firstName} {o.user?.lastName}</td>
                      <td className="px-4 py-3 font-display text-sm text-[var(--color-accent)] whitespace-nowrap">{o.total?.toLocaleString("fr-DZ")} DA</td>
                      <td className="px-4 py-3 font-mono text-[10px] text-[var(--color-muted)] uppercase">
                        {o.deliveryType === "domicile" ? `🚚 ${o.deliveryAddress?.wilaya || ""}` : "🏪 Atelier"}
                      </td>
                      <td className="px-4 py-3 font-mono text-[10px] text-[var(--color-muted)] uppercase">
                        {o.paymentMethod === "cash" ? "Espèces" : "BaridiMob"}
                      </td>
                      <td className={`px-4 py-3 font-mono text-[10px] uppercase tracking-wider whitespace-nowrap ${s.color}`}>{s.label}</td>
                      <td className="px-4 py-3">
                        <select value={o.status}
                          onChange={(e) => updateStatus(o._id, e.target.value)}
                          className="bg-[var(--color-bg)] border border-[var(--color-border)] focus:border-[var(--color-accent)] outline-none px-2 py-1 text-[var(--color-text)] text-xs transition-colors">
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>{STATUS_STYLES[st].label}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3 font-mono text-[10px] text-[var(--color-muted)] whitespace-nowrap">
                        {new Date(o.createdAt).toLocaleDateString("fr-DZ")}
                      </td>
                      <td className="px-4 py-3">
                        <button onClick={() => setExpanded(expanded === o._id ? null : o._id)}
                          className="font-mono text-xs text-[var(--color-accent-2)] hover:underline uppercase tracking-wider">
                          {expanded === o._id ? "Masquer" : "Voir"}
                        </button>
                      </td>
                    </tr>
                    {expanded === o._id && (
                      <tr key={`${o._id}-detail`} className="border-b border-[var(--color-border)] bg-[var(--color-bg)]">
                        <td colSpan={8} className="px-6 py-4">
                          <div className="flex flex-col gap-2">
                            {o.items?.map((item, i) => (
                              <div key={i} className="flex justify-between text-xs">
                                <span className="text-[var(--color-muted)]">{item.name} <span className="text-[var(--color-border)]">×{item.quantity}</span></span>
                                <span className="font-mono text-[var(--color-text)]">{(item.price * item.quantity).toLocaleString("fr-DZ")} DA</span>
                              </div>
                            ))}
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex gap-2 justify-center">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button key={p} onClick={() => setPage(p)}
              className={`w-9 h-9 font-mono text-xs transition-colors ${p === page ? "bg-[var(--color-accent)] text-white" : "bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-muted)] hover:border-[var(--color-accent)]"}`}>
              {p}
            </button>
          ))}
        </div>
      )}
    </main>
  );
};

export default AdminOrders;
