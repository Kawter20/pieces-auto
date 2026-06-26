import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useApi } from "../hooks/useApi";

const STATUS_STYLES = {
  en_attente:     { label: "En attente",     cls: "text-[var(--color-muted)]   border-[var(--color-border)]"        },
  en_preparation: { label: "En préparation", cls: "text-[var(--color-accent-2)]   border-[var(--color-accent-2)]/30"     },
  expediee:       { label: "Expédiée",       cls: "text-[var(--color-accent)]   border-[var(--color-accent)]/30"     },
  livree:         { label: "Livrée",         cls: "text-emerald-400 border-emerald-400/30"    },
  annulee:        { label: "Annulée",        cls: "text-[var(--color-muted)]   border-[var(--color-border)] line-through" },
};

const Badge = ({ status }) => {
  const s = STATUS_STYLES[status] || STATUS_STYLES.en_attente;
  return (
    <span className={`font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 border ${s.cls}`}>
      {s.label}
    </span>
  );
};

const Account = () => {
  const { user, logout, isAuthenticated, loading: authLoading } = useAuth();
  const { get, post } = useApi();
  const navigate = useNavigate();

  const [orders,        setOrders]        = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [messages,      setMessages]      = useState([]);
  const [msgContent,    setMsgContent]    = useState("");
  const [msgSending,    setMsgSending]    = useState(false);
  const [msgFeedback,   setMsgFeedback]   = useState("");
  const [activeTab,     setActiveTab]     = useState("orders");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) navigate("/login");
  }, [authLoading, isAuthenticated, navigate]);

  useEffect(() => {
    if (!isAuthenticated) return;
    get("/api/orders")
      .then((d) => setOrders(d.orders || []))
      .catch(() => {})
      .finally(() => setLoadingOrders(false));
  }, [isAuthenticated]); // eslint-disable-line

  // Charger les messages quand l'onglet "message" est actif
  const loadMessages = () => {
    get("/api/messages")
      .then((d) => setMessages(d.messages || []))
      .catch(() => {});
  };

  useEffect(() => {
    if (activeTab === "message" && isAuthenticated) {
      loadMessages();
    }
  }, [activeTab, isAuthenticated]); // eslint-disable-line

  // Scroll vers le bas quand nouveaux messages
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!msgContent.trim()) return;
    setMsgSending(true);
    try {
      const res  = await post("/api/messages", { content: msgContent.trim() });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setMsgContent("");
      setMsgFeedback("");
      loadMessages(); // recharge la conversation
    } catch (err) {
      setMsgFeedback(err.message || "Erreur");
    } finally {
      setMsgSending(false);
    }
  };

  if (authLoading) return (
    <main className="flex-1 flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin" />
    </main>
  );

  return (
    <main className="flex-1">

      {/* ── En-tête ────────────────────────────────────────────────── */}
      <section className="border-b border-[var(--color-border)] bg-[var(--color-bg)]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">

          <div className="flex items-center gap-3 mb-2">
            <div className="w-6 h-px bg-[var(--color-accent)]" />
            <span className="font-mono text-xs text-[var(--color-accent)] uppercase tracking-widest">
              Espace client
            </span>
          </div>

          <div className="flex items-end justify-between gap-4 flex-wrap">
            <div>
              <h1 className="font-display text-4xl uppercase tracking-tight text-[var(--color-text)]">
                {user?.firstName} {user?.lastName}
              </h1>
              <p className="text-[var(--color-muted)] text-sm mt-1">{user?.email}</p>
            </div>
            <button
              onClick={() => { logout(); navigate("/"); }}
              className="px-5 py-2 border border-[var(--color-border)] hover:border-[var(--color-accent)] text-[var(--color-muted)] hover:text-[var(--color-accent)] font-display text-xs uppercase tracking-widest transition-colors"
            >
              Déconnexion
            </button>
          </div>

          {/* Onglets */}
          <div className="flex gap-1 mt-8">
            {[
              { key: "orders",  label: "Mes commandes" },
              { key: "info",    label: "Mes infos"     },
              { key: "message", label: "Contacter"     },
            ].map(({ key, label }) => (
              <button key={key} onClick={() => setActiveTab(key)}
                className={`px-5 py-2 font-display text-xs uppercase tracking-widest transition-colors ${
                  activeTab === key
                    ? "bg-[var(--color-accent)] text-white"
                    : "bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-muted)] hover:text-[var(--color-text)]"
                }`}>
                {label}
              </button>
            ))}
          </div>

        </div>
      </section>

      {/* ── Corps ──────────────────────────────────────────────────── */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">

        {/* Commandes */}
        {activeTab === "orders" && (
          <div className="flex flex-col gap-4">
            <p className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider">
              {orders.length} commande{orders.length !== 1 ? "s" : ""}
            </p>

            {loadingOrders ? (
              <div className="flex flex-col gap-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-20 bg-[var(--color-surface)] animate-pulse" />
                ))}
              </div>
            ) : orders.length === 0 ? (
              <div className="border border-dashed border-[var(--color-border)] py-16 text-center">
                <p className="text-[var(--color-muted)] font-mono text-sm">Aucune commande pour l'instant.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {orders.map((order) => (
                  <Link
                    key={order._id}
                    to={`/account/orders/${order._id}`}
                    className="bg-[var(--color-surface)] border border-[var(--color-border)] hover:border-[var(--color-accent)] p-5 flex flex-col sm:flex-row sm:items-center gap-4 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-mono text-[10px] text-[var(--color-muted)] uppercase tracking-wider">
                        {new Date(order.createdAt).toLocaleDateString("fr-DZ", {
                          day: "2-digit", month: "long", year: "numeric",
                        })}
                      </p>
                      <p className="font-mono text-xs text-[var(--color-border)] mt-0.5 truncate">
                        {order._id}
                      </p>
                      <p className="text-[var(--color-muted)] text-xs mt-1">
                        {order.items?.length || 0} article{(order.items?.length || 0) > 1 ? "s" : ""}{" "}
                        · {order.paymentMethod === "cash" ? "À la livraison" : "BaridiMob"}
                      </p>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <Badge status={order.status} />
                      <p className="font-display text-lg text-[var(--color-accent)]">
                        {order.total?.toLocaleString("fr-DZ")}
                        <span className="font-mono text-xs text-[var(--color-muted)] ml-1">DA</span>
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Infos personnelles */}
        {activeTab === "info" && (
          <div className="bg-[var(--color-surface)] border border-[var(--color-border)] p-6 max-w-lg">
            <h2 className="font-display text-sm uppercase tracking-widest text-[var(--color-text)] mb-5">
              Informations personnelles
            </h2>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: "Prénom",    value: user?.firstName            },
                { label: "Nom",       value: user?.lastName             },
                { label: "E-mail",    value: user?.email                },
                { label: "Téléphone", value: user?.phone                },
                { label: "Wilaya",    value: user?.address?.wilaya  || "—" },
                { label: "Commune",   value: user?.address?.commune || "—" },
              ].map(({ label, value }) => (
                <div key={label}>
                  <p className="font-mono text-[10px] text-[var(--color-muted)] uppercase tracking-wider">
                    {label}
                  </p>
                  <p className="text-[var(--color-text)] text-sm mt-0.5">{value}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Messagerie */}
        {activeTab === "message" && (
          <div className="flex flex-col gap-4 max-w-2xl">
            <h2 className="font-display text-sm uppercase tracking-widest text-[var(--color-text)]">
              Messagerie avec l'admin
            </h2>

            {/* Fil de conversation */}
            <div className="bg-[var(--color-surface)] border border-[var(--color-border)] flex flex-col gap-0 min-h-[300px] max-h-[450px] overflow-y-auto p-4 gap-3">
              {messages.length === 0 ? (
                <div className="flex-1 flex items-center justify-center py-10">
                  <p className="text-[var(--color-muted)] font-mono text-sm text-center">
                    Aucun message. Écrivez-nous ci-dessous.
                  </p>
                </div>
              ) : (
                messages.map((msg) => {
                  const isMe = msg.sender?.role !== "admin";
                  return (
                    <div key={msg._id}
                      className={`flex flex-col gap-1 ${isMe ? "items-end" : "items-start"}`}>
                      <div className={`max-w-[80%] px-4 py-2.5 text-sm leading-relaxed ${
                        isMe
                          ? "bg-[var(--color-accent)] text-white"
                          : "bg-[var(--color-bg)] border border-[var(--color-border)] text-[var(--color-text)]"
                      }`}>
                        {msg.content}
                      </div>
                      <span className="font-mono text-[10px] text-[var(--color-muted)]">
                        {isMe ? "Vous" : "Admin"} · {new Date(msg.createdAt).toLocaleString("fr-DZ", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Formulaire envoi */}
            <form onSubmit={sendMessage} className="flex flex-col gap-3">
              <textarea
                value={msgContent}
                onChange={(e) => setMsgContent(e.target.value)}
                rows={3} required
                placeholder="Votre message…"
                className="bg-[var(--color-surface)] border border-[var(--color-border)] focus:border-[var(--color-accent)] outline-none px-4 py-3 text-[var(--color-text)] placeholder-[var(--color-muted)] text-sm transition-colors resize-none"
              />
              {msgFeedback && (
                <p className="bg-[var(--color-accent)]/10 border border-[var(--color-accent)]/30 text-[var(--color-accent)] font-mono text-xs px-4 py-2">
                  {msgFeedback}
                </p>
              )}
              <button type="submit" disabled={msgSending}
                className="bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] disabled:opacity-50 text-white font-display uppercase tracking-widest text-sm py-3 transition-colors">
                {msgSending ? "Envoi…" : "Envoyer"}
              </button>
            </form>
          </div>
        )}

      </div>
    </main>
  );
};

export default Account;
