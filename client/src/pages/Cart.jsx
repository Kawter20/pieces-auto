import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api} from "../services/api";
import { getImageUrl } from "../services/api";

const SHIPPING_FEE = 500; // DZD — même valeur que le serveur

const CartItem = ({ item, onQtyChange, onRemove }) => {
  const { part, quantity } = item;
  const [busy, setBusy] = useState(false);

  const update = async (newQty) => {
    setBusy(true);
    await onQtyChange(part._id, newQty);
    setBusy(false);
  };

  const remove = async () => {
    setBusy(true);
    await onRemove(part._id);
  };

  return (
    <div className="flex gap-4 py-5 border-b border-[var(--color-border)] last:border-0">
      {/* Image */}
      <Link to={`/parts/${part._id}`} className="shrink-0 w-20 h-20 bg-[var(--color-surface)] border border-[var(--color-border)] overflow-hidden">
        {part.images?.[0]
          ? <img src={imageUrl(part.images[0])} alt={part.name} className="w-full h-full object-cover" />
          : <div className="w-full h-full flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7 text-[var(--color-border)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5M4.5 3h15A1.5 1.5 0 0121 4.5v15a1.5 1.5 0 01-1.5 1.5h-15A1.5 1.5 0 013 19.5v-15A1.5 1.5 0 014.5 3z" />
              </svg>
            </div>
        }
      </Link>

      {/* Infos */}
      <div className="flex-1 min-w-0 flex flex-col gap-1">
        <p className="font-mono text-[10px] text-[var(--color-muted)] uppercase tracking-wider">Réf. {part.reference}</p>
        <Link to={`/parts/${part._id}`} className="font-display text-sm uppercase tracking-wider text-[var(--color-text)] hover:text-[var(--color-accent)] transition-colors line-clamp-2">
          {part.name}
        </Link>
        <p className="text-[var(--color-muted)] text-xs">{part.brand?.name}</p>

        <div className="mt-2 flex items-center gap-3 flex-wrap">
          {/* Quantité */}
          <div className="flex items-center border border-[var(--color-border)]">
            <button disabled={busy || quantity <= 1} onClick={() => update(quantity - 1)}
              className="w-8 h-8 text-[var(--color-muted)] hover:text-[var(--color-text)] disabled:opacity-30 transition-colors text-sm">−</button>
            <span className="w-8 text-center font-mono text-xs text-[var(--color-text)]">{quantity}</span>
            <button disabled={busy || quantity >= part.stock} onClick={() => update(quantity + 1)}
              className="w-8 h-8 text-[var(--color-muted)] hover:text-[var(--color-text)] disabled:opacity-30 transition-colors text-sm">+</button>
          </div>

          {/* Supprimer */}
          <button disabled={busy} onClick={remove}
            className="font-mono text-[10px] text-[var(--color-muted)] hover:text-[var(--color-accent)] uppercase tracking-wider transition-colors disabled:opacity-30">
            Supprimer
          </button>
        </div>
      </div>

      {/* Prix */}
      <div className="shrink-0 text-right">
        <p className="font-display text-lg text-[var(--color-accent)]">
          {(part.price * quantity).toLocaleString("fr-DZ")}
          <span className="font-mono text-xs text-[var(--color-muted)] ml-1">DA</span>
        </p>
        <p className="font-mono text-[10px] text-[var(--color-muted)] mt-0.5">{part.price.toLocaleString("fr-DZ")} × {quantity}</p>
      </div>
    </div>
  );
};

const Cart = () => {
  const { token }    = useAuth();
  const navigate     = useNavigate();
  const [cart,    setCart]    = useState(null);
  const [total,   setTotal]   = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchCart = async () => {
    if (!token) { navigate("/login"); return; }
    try {
      const res = await fetch("https://pieces-auto-2.onrender.com/api/cart", { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      setCart(data.cart);
      setTotal(data.total || 0);
    } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => { fetchCart(); }, []); // eslint-disable-line

  const updateQty = async (partId, quantity) => {
    await fetch("https://pieces-auto-2.onrender.com/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ partId, quantity }),
    });
    await fetchCart();
  };

  const removeItem = async (partId) => {
    await fetch(`https://pieces-auto-2.onrender.com/api/cart/${partId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    await fetchCart();
  };

  const items = cart?.items || [];
  const subtotal    = total;
  const shippingFee = items.length > 0 ? SHIPPING_FEE : 0;
  const grandTotal  = subtotal + shippingFee;

  return (
    <main className="flex-1">
      <section className="border-b border-[var(--color-border)] bg-[var(--color-bg)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-6 h-px bg-[var(--color-accent)]" />
            <span className="font-mono text-xs text-[var(--color-accent)] uppercase tracking-widest">Commande</span>
          </div>
          <h1 className="font-display text-4xl uppercase tracking-tight text-[var(--color-text)]">Mon Panier</h1>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex gap-10 flex-col lg:flex-row">

        {/* ── Liste articles ─────────────────────────────────────── */}
        <div className="flex-1 min-w-0">
          {loading ? (
            <div className="flex flex-col gap-4">
              {[1,2,3].map(i => <div key={i} className="h-24 bg-[var(--color-surface)] animate-pulse" />)}
            </div>
          ) : items.length === 0 ? (
            <div className="border border-dashed border-[var(--color-border)] py-20 text-center flex flex-col items-center gap-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12 text-[var(--color-border)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
              </svg>
              <p className="text-[var(--color-muted)] font-mono text-sm">Votre panier est vide.</p>
              <Link to="/parts" className="px-6 py-2.5 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white font-display text-sm uppercase tracking-widest transition-colors">
                Voir le catalogue
              </Link>
            </div>
          ) : (
            <div className="bg-[var(--color-surface)] border border-[var(--color-border)] px-6">
              {items.map((item) => (
                <CartItem key={item.part._id} item={item} onQtyChange={updateQty} onRemove={removeItem} />
              ))}
            </div>
          )}
        </div>

        {/* ── Récapitulatif ──────────────────────────────────────── */}
        {items.length > 0 && (
          <aside className="w-full lg:w-72 shrink-0">
            <div className="bg-[var(--color-surface)] border border-[var(--color-border)] p-6 flex flex-col gap-4 sticky top-20">
              <h2 className="font-display text-sm uppercase tracking-widest text-[var(--color-text)]">Récapitulatif</h2>

              <div className="flex flex-col gap-3 py-4 border-t border-b border-[var(--color-border)]">
                <div className="flex justify-between">
                  <span className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider">Sous-total</span>
                  <span className="font-mono text-xs text-[var(--color-text)]">{subtotal.toLocaleString("fr-DZ")} DA</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider">Livraison</span>
                  <span className="font-mono text-xs text-[var(--color-accent-2)]">{shippingFee.toLocaleString("fr-DZ")} DA</span>
                </div>
                <p className="font-mono text-[10px] text-[var(--color-border)]">
                  Livraison domicile · retrait atelier gratuit
                </p>
              </div>

              <div className="flex justify-between items-baseline">
                <span className="font-display text-sm uppercase tracking-wider text-[var(--color-text)]">Total</span>
                <span className="font-display text-2xl text-[var(--color-accent)]">
                  {grandTotal.toLocaleString("fr-DZ")}
                  <span className="font-mono text-xs text-[var(--color-muted)] ml-1">DA</span>
                </span>
              </div>

              <button onClick={() => navigate("/checkout")}
                className="w-full bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white font-display uppercase tracking-widest text-sm py-3 transition-colors mt-2">
                Commander
              </button>

              <Link to="/parts" className="text-center font-mono text-xs text-[var(--color-muted)] hover:text-[var(--color-text)] uppercase tracking-wider transition-colors">
                ← Continuer les achats
              </Link>
            </div>
          </aside>
        )}

      </div>
    </main>
  );
};

export default Cart;
