import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import { getImageUrl } from "../services/api";


const AVAILABILITY = {
  en_stock:     { label: "En stock",     color: "text-emerald-400", dot: "bg-emerald-400" },
  rupture:      { label: "Rupture",      color: "text-[var(--color-accent)]",  dot: "bg-[var(--color-accent)]"  },
  sur_commande: { label: "Sur commande", color: "text-[var(--color-accent-2)]",  dot: "bg-[var(--color-accent-2)]"  },
};

const PartDetail = () => {
  const { id }       = useParams();
  const navigate     = useNavigate();
  const { token }    = useAuth();

  const [part,     setPart]     = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [imgIdx,   setImgIdx]   = useState(0);
  const [qty,      setQty]      = useState(1);
  const [adding,   setAdding]   = useState(false);
  const [msg,      setMsg]      = useState({ text: "", ok: true });

  useEffect(() => {
    fetch(`/api/parts/${id}`)
      .then((r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then((d) => setPart(d.part))
      .catch(() => navigate("/parts"))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const avail = part ? (AVAILABILITY[part.availability] || AVAILABILITY.en_stock) : null;

  const handleAddToCart = async () => {
    if (!token) { navigate("/login"); return; }
    setAdding(true);
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ partId: id, quantity: qty }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      window.dispatchEvent(new Event("cart-updated"));
      setMsg({ text: "Ajouté au panier ✓", ok: true });
    } catch (err) {
      setMsg({ text: err.message || "Erreur", ok: false });
    } finally {
      setAdding(false);
      setTimeout(() => setMsg({ text: "", ok: true }), 3000);
    }
  };

  if (loading) return (
    <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="grid md:grid-cols-2 gap-10">
        <div className="aspect-square bg-[var(--color-surface)] animate-pulse" />
        <div className="flex flex-col gap-4">
          {[80, 40, 60, 100, 40].map((w, i) => (
            <div key={i} className={`h-5 bg-[var(--color-surface)] animate-pulse`} style={{ width: `${w}%` }} />
          ))}
        </div>
      </div>
    </main>
  );

  if (!part) return null;

  const images = part.images?.length ? part.images : [null];

  return (
    <main className="flex-1">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">

        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 font-mono text-xs text-[var(--color-muted)] mb-8 flex-wrap">
          <Link to="/" className="hover:text-[var(--color-text)] transition-colors">Accueil</Link>
          <span className="text-[var(--color-border)]">/</span>
          <Link to="/parts" className="hover:text-[var(--color-text)] transition-colors">Catalogue</Link>
          <span className="text-[var(--color-border)]">/</span>
          <span className="text-[var(--color-accent)] line-clamp-1">{part.name}</span>
        </nav>

        <div className="grid md:grid-cols-2 gap-10 lg:gap-16">

          {/* ── Galerie ────────────────────────────────────────────── */}
          <div className="flex flex-col gap-3">
            {/* Image principale */}
            <div className="aspect-square bg-[var(--color-surface)] border border-[var(--color-border)] overflow-hidden flex items-center justify-center">
              {images[imgIdx] ? (
                <img src={getImageUrl(images[imgIdx])} alt={part.name} className="w-full h-full object-cover" />
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="w-20 h-20 text-[var(--color-border)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5M4.5 3h15A1.5 1.5 0 0121 4.5v15a1.5 1.5 0 01-1.5 1.5h-15A1.5 1.5 0 013 19.5v-15A1.5 1.5 0 014.5 3z" />
                </svg>
              )}
            </div>
            {/* Miniatures */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {images.map((src, i) => (
                  <button key={i} onClick={() => setImgIdx(i)}
                    className={`shrink-0 w-16 h-16 border overflow-hidden transition-colors ${imgIdx === i ? "border-[var(--color-accent)]" : "border-[var(--color-border)] hover:border-[var(--color-muted)]"}`}>
                    {src
                      ? <img src={src} alt="" className="w-full h-full object-cover" />
                      : <div className="w-full h-full bg-[var(--color-surface)]" />
                    }
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── Infos ──────────────────────────────────────────────── */}
          <div className="flex flex-col gap-5">

            {/* Référence + position */}
            <div className="flex items-center gap-3 flex-wrap">
              {part.reference && (
                <span className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider bg-[var(--color-surface)] border border-[var(--color-border)] px-3 py-1">
                  Réf. {part.reference}
                </span>
              )}
              {part.position && (
                <span className="font-mono text-xs text-[var(--color-accent-2)] uppercase tracking-wider bg-[var(--color-accent-2)]/10 border border-[var(--color-accent-2)]/30 px-3 py-1">
                  📍 {{
                    avant_gauche:   "Avant gauche",
                    avant_droite:   "Avant droite",
                    arriere_gauche: "Arrière gauche",
                    arriere_droite: "Arrière droite",
                  }[part.position]}
                </span>
              )}
            </div>

            <div>
              <p className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider mb-1">
                {part.brand?.name} · {part.category?.name}
              </p>
              <h1 className="font-display text-3xl md:text-4xl uppercase tracking-tight text-[var(--color-text)]">
                {part.name}
              </h1>
            </div>

            {/* Disponibilité */}
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${avail.dot}`} />
              <span className={`font-mono text-xs uppercase tracking-wider ${avail.color}`}>
                {avail.label}
              </span>
              {part.stock > 0 && (
                <span className="font-mono text-xs text-[var(--color-muted)]">· {part.stock} en stock</span>
              )}
            </div>

            {/* Prix */}
            <div className="border-t border-b border-[var(--color-border)] py-5">
              <p className="font-display text-5xl text-[var(--color-accent)]">
                {part.price.toLocaleString("fr-DZ")}
                <span className="text-xl text-[var(--color-muted)] font-mono ml-2">DA</span>
              </p>
            </div>

            {/* Description */}
            {part.description && (
              <p className="text-[var(--color-muted)] text-sm leading-relaxed">{part.description}</p>
            )}

            {/* Compatibilité */}
            {part.models?.length > 0 && (
              <div>
                <p className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider mb-2">
                  Compatible avec
                </p>
                <div className="flex flex-wrap gap-2">
                  {part.models.map((m) => (
                    <span key={m._id} className="font-mono text-xs text-[var(--color-text)] bg-[var(--color-surface)] border border-[var(--color-border)] px-3 py-1">
                      {m.name}{m.yearStart ? ` (${m.yearStart}${m.yearEnd ? `–${m.yearEnd}` : "+"})`  : ""}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Quantité + Ajout panier */}
            <div className="flex gap-3 items-center mt-2">
              {/* Sélecteur quantité */}
              <div className="flex items-center border border-[var(--color-border)]">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-10 h-10 text-[var(--color-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface)] transition-colors font-display text-lg">
                  −
                </button>
                <span className="w-10 h-10 flex items-center justify-center font-mono text-sm text-[var(--color-text)]">
                  {qty}
                </span>
                <button onClick={() => setQty((q) => Math.min(part.stock || 99, q + 1))}
                  className="w-10 h-10 text-[var(--color-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface)] transition-colors font-display text-lg">
                  +
                </button>
              </div>

              {/* Bouton principal */}
              <button onClick={handleAddToCart} disabled={adding || part.availability === "rupture"}
                className="flex-1 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] disabled:opacity-40 disabled:cursor-not-allowed text-white font-display uppercase tracking-widest text-sm py-3 transition-colors">
                {adding ? "Ajout…" : part.availability === "rupture" ? "Indisponible" : "Ajouter au panier"}
              </button>
            </div>

            {/* Message feedback */}
            {msg.text && (
              <p className={`font-mono text-xs px-4 py-3 border ${
                msg.ok
                  ? "bg-emerald-400/10 border-emerald-400/30 text-emerald-400"
                  : "bg-[var(--color-accent)]/10 border-[var(--color-accent)]/30 text-[var(--color-accent)]"
              }`}>
                {msg.text}
              </p>
            )}

            {/* Lien panier */}
            <Link to="/cart" className="font-mono text-xs text-[var(--color-accent-2)] hover:underline uppercase tracking-wider mt-1">
              Voir le panier →
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
};

export default PartDetail;
