import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useApi } from "../hooks/useApi";

const STATUS = {
  en_attente:     { label: "En attente",     color: "text-[var(--color-muted)]",    dot: "bg-[var(--color-muted)]"    },
  en_preparation: { label: "En préparation", color: "text-[var(--color-accent-2)]",    dot: "bg-[var(--color-accent-2)]"    },
  expediee:       { label: "Expédiée",       color: "text-[var(--color-accent)]",    dot: "bg-[var(--color-accent)]"    },
  livree:         { label: "Livrée",         color: "text-emerald-400",  dot: "bg-emerald-400"  },
  annulee:        { label: "Annulée",        color: "text-[var(--color-muted)]",    dot: "bg-[var(--color-muted)]"    },
};

const PAYMENT = {
  cash:      "Paiement à la livraison (espèces)",
  baridimob: "BaridiMob (CCP / Baridi)",
};

const DELIVERY = {
  domicile:        "Livraison à domicile",
  retrait_atelier: "Retrait à l'atelier",
};

const OrderConfirmation = () => {
  const { orderId } = useParams();
  const navigate    = useNavigate();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { getAuth } = useApi();

  const [order,   setOrder]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) { navigate("/login"); return; }

    getAuth(`/orders/${orderId}`)
      .then((d) => setOrder(d.order))
      .catch((e) => setError(e.message || "Commande introuvable."))
      .finally(() => setLoading(false));
  }, [orderId, authLoading, isAuthenticated]); // eslint-disable-line

  // ── Loading ───────────────────────────────────────────────────────────────
  if (authLoading || loading) return (
    <main className="flex-1 flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin" />
    </main>
  );

  // ── Erreur ────────────────────────────────────────────────────────────────
  if (error) return (
    <main className="flex-1 flex flex-col items-center justify-center gap-4 px-4">
      <p className="text-[var(--color-accent)] font-mono text-sm">{error}</p>
      <Link to="/account" className="font-mono text-xs text-[var(--color-accent-2)] hover:underline uppercase tracking-wider">
        ← Mes commandes
      </Link>
    </main>
  );

  if (!order) return null;

  const status = STATUS[order.status] || STATUS.en_attente;

  return (
    <main className="flex-1">

      {/* ── En-tête ────────────────────────────────────────────────── */}
      <section className="border-b border-[var(--color-border)] bg-[var(--color-bg)]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
          <nav className="flex items-center gap-2 font-mono text-xs text-[var(--color-muted)] mb-6">
            <Link to="/" className="hover:text-[var(--color-text)] transition-colors">Accueil</Link>
            <span className="text-[var(--color-border)]">/</span>
            <Link to="/account" className="hover:text-[var(--color-text)] transition-colors">Mon compte</Link>
            <span className="text-[var(--color-border)]">/</span>
            <span className="text-[var(--color-accent)]">Commande</span>
          </nav>

          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <span className="font-mono text-xs text-[var(--color-accent)] uppercase tracking-widest">
                Confirmation de commande
              </span>
              <h1 className="font-display text-3xl uppercase tracking-tight text-[var(--color-text)] mt-1">
                Merci pour votre commande
              </h1>
            </div>
            {/* Statut */}
            <div className="flex items-center gap-2 bg-[var(--color-surface)] border border-[var(--color-border)] px-4 py-2">
              <span className={`w-2 h-2 rounded-full ${status.dot}`} />
              <span className={`font-mono text-xs uppercase tracking-wider ${status.color}`}>
                {status.label}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Corps ──────────────────────────────────────────────────── */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 flex flex-col gap-6">

        {/* Numéro + date */}
        <div className="bg-[var(--color-surface)] border border-[var(--color-border)] px-6 py-5 grid sm:grid-cols-2 gap-4">
          <div>
            <p className="font-mono text-[10px] text-[var(--color-muted)] uppercase tracking-wider mb-1">
              Numéro de commande
            </p>
            <p className="font-mono text-xs text-[var(--color-accent)] break-all">{order._id}</p>
          </div>
          <div>
            <p className="font-mono text-[10px] text-[var(--color-muted)] uppercase tracking-wider mb-1">
              Date
            </p>
            <p className="font-mono text-sm text-[var(--color-text)]">
              {new Date(order.createdAt).toLocaleDateString("fr-DZ", {
                day: "2-digit", month: "long", year: "numeric",
                hour: "2-digit", minute: "2-digit",
              })}
            </p>
          </div>
        </div>

        {/* Articles commandés */}
        <div className="bg-[var(--color-surface)] border border-[var(--color-border)] overflow-hidden">
          <div className="px-6 py-4 border-b border-[var(--color-border)]">
            <h2 className="font-display text-sm uppercase tracking-widest text-[var(--color-text)]">
              Articles commandés
            </h2>
          </div>

          <div className="divide-y divide-[var(--color-border)]">
            {order.items?.map((item, i) => (
              <div key={i} className="px-6 py-4 flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <p className="font-display text-sm uppercase tracking-wider text-[var(--color-text)] line-clamp-2">
                    {item.name}
                  </p>
                  <div className="flex items-center gap-3 mt-1 flex-wrap">
                    <span className="font-mono text-[10px] text-[var(--color-muted)] uppercase tracking-wider">
                      Réf. {item.reference}
                    </span>
                    <span className="font-mono text-[10px] text-[var(--color-border)]">·</span>
                    <span className="font-mono text-[10px] text-[var(--color-muted)]">
                      Qté : {item.quantity}
                    </span>
                    <span className="font-mono text-[10px] text-[var(--color-muted)]">
                      × {item.price?.toLocaleString("fr-DZ")} DA
                    </span>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-display text-base text-[var(--color-accent)]">
                    {(item.price * item.quantity).toLocaleString("fr-DZ")}
                    <span className="font-mono text-xs text-[var(--color-muted)] ml-1">DA</span>
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Totaux */}
          <div className="px-6 py-4 border-t border-[var(--color-border)] bg-[var(--color-bg)] flex flex-col gap-2">
            <div className="flex justify-between">
              <span className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider">Sous-total</span>
              <span className="font-mono text-xs text-[var(--color-text)]">
                {order.subtotal?.toLocaleString("fr-DZ")} DA
              </span>
            </div>
            <div className="flex justify-between">
              <span className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider">Livraison</span>
              <span className={`font-mono text-xs ${order.shippingFee === 0 ? "text-emerald-400" : "text-[var(--color-accent-2)]"}`}>
                {order.shippingFee === 0 ? "Gratuit" : `${order.shippingFee?.toLocaleString("fr-DZ")} DA`}
              </span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between">
                <span className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider">Remise</span>
                <span className="font-mono text-xs text-emerald-400">
                  − {order.discount?.toLocaleString("fr-DZ")} DA
                </span>
              </div>
            )}
            <div className="flex justify-between items-baseline pt-2 border-t border-[var(--color-border)] mt-1">
              <span className="font-display text-sm uppercase tracking-wider text-[var(--color-text)]">Total</span>
              <span className="font-display text-2xl text-[var(--color-accent)]">
                {order.total?.toLocaleString("fr-DZ")}
                <span className="font-mono text-xs text-[var(--color-muted)] ml-1">DA</span>
              </span>
            </div>
          </div>
        </div>

        {/* Paiement + Livraison */}
        <div className="grid sm:grid-cols-2 gap-4">

          {/* Paiement */}
          <div className="bg-[var(--color-surface)] border border-[var(--color-border)] px-6 py-5">
            <p className="font-mono text-[10px] text-[var(--color-muted)] uppercase tracking-wider mb-3">
              Mode de paiement
            </p>
            <p className="font-display text-sm uppercase tracking-wider text-[var(--color-text)]">
              {PAYMENT[order.paymentMethod] || order.paymentMethod}
            </p>
            <div className="flex items-center gap-2 mt-2">
              <span className={`w-1.5 h-1.5 rounded-full ${
                order.paymentStatus === "paye" ? "bg-emerald-400" :
                order.paymentStatus === "echec" ? "bg-[var(--color-accent)]" : "bg-[var(--color-muted)]"
              }`} />
              <span className="font-mono text-[10px] text-[var(--color-muted)] uppercase tracking-wider">
                {order.paymentStatus === "paye"      ? "Payé"         :
                 order.paymentStatus === "echec"     ? "Échec"        :
                                                       "En attente de paiement"}
              </span>
            </div>
          </div>

          {/* Livraison */}
          <div className="bg-[var(--color-surface)] border border-[var(--color-border)] px-6 py-5">
            <p className="font-mono text-[10px] text-[var(--color-muted)] uppercase tracking-wider mb-3">
              Mode de livraison
            </p>
            <p className="font-display text-sm uppercase tracking-wider text-[var(--color-text)]">
              {DELIVERY[order.deliveryType] || order.deliveryType}
            </p>
            {order.deliveryType === "domicile" && order.deliveryAddress?.wilaya && (
              <div className="mt-2 flex flex-col gap-0.5">
                <p className="font-mono text-xs text-[var(--color-muted)]">{order.deliveryAddress.wilaya}</p>
                {order.deliveryAddress.commune && (
                  <p className="font-mono text-xs text-[var(--color-muted)]">{order.deliveryAddress.commune}</p>
                )}
                {order.deliveryAddress.details && (
                  <p className="font-mono text-xs text-[var(--color-muted)]">{order.deliveryAddress.details}</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Encart BaridiMob */}
        {order.paymentMethod === "baridimob" && order.paymentStatus !== "paye" && (
          <div className="border border-[var(--color-accent-2)]/40 bg-[var(--color-accent-2)]/5 px-6 py-5 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <span className="text-2xl">📱</span>
              <div>
                <p className="font-display text-sm uppercase tracking-wider text-[var(--color-accent-2)]">
                  Instructions de paiement BaridiMob
                </p>
                <p className="font-mono text-[10px] text-[var(--color-muted)] uppercase tracking-wider mt-0.5">
                  À effectuer dans les 24h
                </p>
              </div>
            </div>

            <ol className="flex flex-col gap-3">
              {[
                "Ouvrez votre application BaridiMob ou connectez-vous sur baridi.dz",
                "Sélectionnez « Virement » puis « Virement vers un compte CCP »",
                <>
                  Effectuez le virement vers le compte :{" "}
                  <span className="font-mono text-[var(--color-accent-2)] font-bold tracking-widest">
                    1234567890 / Clé 89
                  </span>
                </>,
                <>
                  Indiquez votre numéro de commande en référence :{" "}
                  <span className="font-mono text-[var(--color-accent)] break-all text-[10px]">
                    {order._id}
                  </span>
                </>,
                "Conservez la capture d'écran de la transaction comme justificatif",
              ].map((step, i) => (
                <li key={i} className="flex gap-3 items-start">
                  <span className="shrink-0 w-5 h-5 bg-[var(--color-accent-2)]/20 border border-[var(--color-accent-2)]/30 text-[var(--color-accent-2)] font-mono text-[10px] flex items-center justify-center mt-0.5">
                    {i + 1}
                  </span>
                  <p className="text-[var(--color-muted)] text-sm leading-relaxed">{step}</p>
                </li>
              ))}
            </ol>

            <div className="border-t border-[var(--color-accent-2)]/20 pt-4 flex items-start gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-[var(--color-accent-2)] shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
              </svg>
              <p className="font-mono text-[10px] text-[var(--color-muted)] leading-relaxed">
                Votre commande sera traitée dès confirmation du paiement par notre équipe.
                En cas de problème, contactez-nous via la messagerie de votre espace client.
              </p>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 flex-wrap">
          <Link to="/parts"
            className="px-6 py-3 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white font-display text-xs uppercase tracking-widest transition-colors">
            Retour à l'accueil
          </Link>
          <Link to="/account"
            className="px-6 py-3 border border-[var(--color-border)] hover:border-[var(--color-accent)] text-[var(--color-muted)] hover:text-[var(--color-text)] font-display text-xs uppercase tracking-widest transition-colors">
            Voir mes commandes
          </Link>
        </div>

      </div>
    </main>
  );
};

export default OrderConfirmation;
