import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// ─── Wilayas d'Algérie (58) ──────────────────────────────────────────────────
const WILAYAS = [
  "01 - Adrar",          "02 - Chlef",           "03 - Laghouat",
  "04 - Oum El Bouaghi", "05 - Batna",           "06 - Béjaïa",
  "07 - Biskra",         "08 - Béchar",          "09 - Blida",
  "10 - Bouira",         "11 - Tamanrasset",     "12 - Tébessa",
  "13 - Tlemcen",        "14 - Tiaret",          "15 - Tizi Ouzou",
  "16 - Alger",          "17 - Djelfa",          "18 - Jijel",
  "19 - Sétif",          "20 - Saïda",           "21 - Skikda",
  "22 - Sidi Bel Abbès", "23 - Annaba",          "24 - Guelma",
  "25 - Constantine",    "26 - Médéa",           "27 - Mostaganem",
  "28 - M'Sila",         "29 - Mascara",         "30 - Ouargla",
  "31 - Oran",           "32 - El Bayadh",       "33 - Illizi",
  "34 - Bordj Bou Arréridj", "35 - Boumerdès",  "36 - El Tarf",
  "37 - Tindouf",        "38 - Tissemsilt",      "39 - El Oued",
  "40 - Khenchela",      "41 - Souk Ahras",      "42 - Tipaza",
  "43 - Mila",           "44 - Aïn Defla",       "45 - Naâma",
  "46 - Aïn Témouchent", "47 - Ghardaïa",        "48 - Relizane",
  "49 - Timimoun",       "50 - Bordj Badji Mokhtar", "51 - Ouled Djellal",
  "52 - Béni Abbès",     "53 - In Salah",            "54 - In Guezzam",
  "55 - Touggourt",      "56 - Djanet",              "57 - El M'Ghair",
  "58 - El Meniaa",
];

// ─── Page Checkout ────────────────────────────────────────────────────────────
const Checkout = () => {
  const { token, user } = useAuth();
  const navigate        = useNavigate();

  const [cart,        setCart]        = useState(null);
  const [cartTotal,   setCartTotal]   = useState(0);
  const [loadingCart, setLoadingCart] = useState(true);
  const [submitting,  setSubmitting]  = useState(false);
  const [error,       setError]       = useState("");

  const [form, setForm] = useState({
    firstName: "",
    lastName:  "",
    phone:     "",
    wilaya:    "",
    commune:   "",
    details:   "",
  });

  // Pré-remplir avec les infos du compte
  useEffect(() => {
    if (user) {
      setForm((f) => ({
        ...f,
        firstName: user.firstName || "",
        lastName:  user.lastName  || "",
        phone:     user.phone     || "",
        wilaya:    user.address?.wilaya  || "",
        commune:   user.address?.commune || "",
      }));
    }
  }, [user]);

  useEffect(() => {
    if (!token) { navigate("/login"); return; }
    fetch("https://pieces-auto-2.onrender.com/api/cart", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((d) => {
        if (!d.cart?.items?.length) { navigate("/cart"); return; }
        setCart(d.cart);
        setCartTotal(d.total || 0);
      })
      .catch(() => navigate("/cart"))
      .finally(() => setLoadingCart(false));
  }, []); // eslint-disable-line

  const change = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  // ── Pas de frais de livraison ──
  const grandTotal = cartTotal;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.phone.trim()) {
      setError("Le numéro de téléphone est obligatoire.");
      return;
    }
    if (!form.wilaya) {
      setError("Veuillez sélectionner votre wilaya.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("https://pieces-auto-2.onrender.com/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          paymentMethod: "cash",
          deliveryType:  "domicile",
          deliveryAddress: {
            wilaya:  form.wilaya,
            commune: form.commune,
            details: form.details,
          },
          clientInfo: {
            firstName: form.firstName,
            lastName:  form.lastName,
            phone:     form.phone,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Erreur lors de la commande.");
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingCart) return (
    <main className="flex-1 flex items-center justify-center">
      <div className="w-10 h-10 border-2 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin" />
    </main>
  );

  const items    = cart?.items || [];
  const inputCls = "bg-[var(--color-bg)] border border-[var(--color-border)] focus:border-[var(--color-accent)] outline-none px-4 py-3 text-[var(--color-text)] placeholder-[var(--color-muted)] text-sm transition-colors w-full";
  const labelCls = "font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider";

  return (
    <main className="flex-1">

      {/* En-tête */}
      <section className="border-b border-[var(--color-border)] bg-[var(--color-bg)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-6 h-px bg-[var(--color-accent)]" />
            <span className="font-mono text-xs text-[var(--color-accent)] uppercase tracking-widest">Finalisation</span>
          </div>
          <h1 className="font-display text-4xl uppercase tracking-tight text-[var(--color-text)]">
            Confirmer la commande
          </h1>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex gap-10 flex-col lg:flex-row">

        {/* ── Formulaire ─────────────────────────────────────────── */}
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col gap-6">

          {/* Informations personnelles */}
          <div className="bg-[var(--color-surface)] border border-[var(--color-border)] p-6 flex flex-col gap-4">
            <h2 className="font-display text-sm uppercase tracking-widest text-[var(--color-text)]">
              Vos informations
            </h2>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className={labelCls}>Prénom</label>
                <input type="text" required value={form.firstName}
                  onChange={(e) => change("firstName", e.target.value)}
                  placeholder="Karim"
                  className={inputCls} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className={labelCls}>Nom</label>
                <input type="text" required value={form.lastName}
                  onChange={(e) => change("lastName", e.target.value)}
                  placeholder="Benali"
                  className={inputCls} />
              </div>
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label className={labelCls}>
                  Téléphone <span className="text-[var(--color-accent)]">*</span>
                </label>
                <input type="tel" required value={form.phone}
                  onChange={(e) => change("phone", e.target.value)}
                  placeholder="0555 000 000"
                  className={inputCls} />
                <p className="font-mono text-[10px] text-[var(--color-muted)]">
                  Requis pour confirmer la livraison
                </p>
              </div>
            </div>
          </div>

          {/* Adresse de livraison */}
          <div className="bg-[var(--color-surface)] border border-[var(--color-border)] p-6 flex flex-col gap-4">
            <h2 className="font-display text-sm uppercase tracking-widest text-[var(--color-text)]">
              Adresse de livraison
            </h2>

            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className={labelCls}>
                  Wilaya <span className="text-[var(--color-accent)]">*</span>
                </label>
                <select required value={form.wilaya}
                  onChange={(e) => change("wilaya", e.target.value)}
                  className={inputCls}>
                  <option value="">Sélectionner une wilaya</option>
                  {WILAYAS.map((w) => <option key={w} value={w}>{w}</option>)}
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className={labelCls}>Commune</label>
                <input type="text" value={form.commune}
                  onChange={(e) => change("commune", e.target.value)}
                  placeholder="Ex : Bir El Djir"
                  className={inputCls} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className={labelCls}>Adresse détaillée</label>
                <textarea value={form.details}
                  onChange={(e) => change("details", e.target.value)}
                  rows={2} placeholder="Rue, N° de porte, résidence…"
                  className="bg-[var(--color-bg)] border border-[var(--color-border)] focus:border-[var(--color-accent)] outline-none px-4 py-3 text-[var(--color-text)] placeholder-[var(--color-muted)] text-sm transition-colors resize-none w-full" />
              </div>
            </div>
          </div>

          {error && (
            <p className="bg-[var(--color-accent)]/10 border border-[var(--color-accent)]/30 text-[var(--color-accent)] font-mono text-xs px-5 py-3">
              {error}
            </p>
          )}

          <button type="submit" disabled={submitting}
            className="w-full bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] disabled:opacity-50 disabled:cursor-not-allowed text-white font-display uppercase tracking-widest text-base py-4 transition-colors">
            {submitting ? "Envoi en cours…" : "Commander"}
          </button>
        </form>

        {/* ── Résumé commande ────────────────────────────────────── */}
        <aside className="w-full lg:w-72 shrink-0">
          <div className="bg-[var(--color-surface)] border border-[var(--color-border)] p-6 flex flex-col gap-4 sticky top-20">
            <h2 className="font-display text-sm uppercase tracking-widest text-[var(--color-text)]">
              Résumé ({items.length} article{items.length > 1 ? "s" : ""})
            </h2>

            <div className="flex flex-col gap-3 max-h-52 overflow-y-auto pr-1">
              {items.map(({ part, quantity }) => (
                <div key={part._id} className="flex justify-between items-start gap-3">
                  <p className="font-display text-xs uppercase tracking-wider text-[var(--color-muted)] line-clamp-2 flex-1">
                    {part.name}
                    <span className="text-[var(--color-border)] ml-1">×{quantity}</span>
                  </p>
                  <p className="font-mono text-xs text-[var(--color-text)] shrink-0">
                    {(part.price * quantity).toLocaleString("fr-DZ")} DA
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-2 pt-4 border-t border-[var(--color-border)]">
              <div className="flex justify-between items-baseline">
                <span className="font-display text-sm uppercase tracking-wider text-[var(--color-text)]">Total</span>
                <span className="font-display text-xl text-[var(--color-accent)]">
                  {grandTotal.toLocaleString("fr-DZ")}
                  <span className="font-mono text-xs text-[var(--color-muted)] ml-1">DA</span>
                </span>
              </div>
            </div>

            <Link to="/cart"
              className="text-center font-mono text-xs text-[var(--color-muted)] hover:text-[var(--color-text)] uppercase tracking-wider transition-colors">
              ← Modifier le panier
            </Link>
          </div>
        </aside>

      </div>
    </main>
  );
};

export default Checkout;
