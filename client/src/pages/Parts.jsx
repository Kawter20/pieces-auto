import { useState, useEffect, useCallback } from "react";
import { Link, useParams, useSearchParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import { api, getImageUrl } from "../services/api";


const AVAILABILITY_LABELS = {
  en_stock:     { label: "En stock",     color: "text-emerald-400" },
  rupture:      { label: "Rupture",      color: "text-[var(--color-accent)]"  },
  sur_commande: { label: "Sur commande", color: "text-[var(--color-accent-2)]"  },
};

const PartCard = ({ part, onAddToCart }) => {
  const avail  = AVAILABILITY_LABELS[part.availability] || AVAILABILITY_LABELS.en_stock;
  const [adding, setAdding] = useState(false);

  const handleAdd = async (e) => {
    e.preventDefault();
    setAdding(true);
    await onAddToCart(part._id);
    setAdding(false);
  };

  return (
    <Link to={`/parts/${part._id}`}
      className="group bg-[var(--color-surface)] border border-[var(--color-border)] hover:border-[var(--color-accent)] flex flex-col transition-all duration-200 overflow-hidden">
      <div className="aspect-[4/3] bg-[var(--color-bg)] overflow-hidden relative">
        {part.images?.[0]
          ? <img src={getImageUrl(part.images[0])} alt={part.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          : <div className="w-full h-full flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-[var(--color-border)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 11-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 004.486-6.336l-3.276 3.277a3.004 3.004 0 01-2.25-2.25l3.276-3.276a4.5 4.5 0 00-6.336 4.486c.091 1.076-.071 2.264-.904 2.95l-.102.085m-1.745 1.437L5.909 7.5H4.5L2.25 3.75l1.5-1.5L7.5 4.5v1.409l4.26 4.26m-1.745 1.437l1.745-1.437m6.615 8.206L15.75 15.75M4.867 19.125h.008v.008h-.008v-.008z" />
              </svg>
            </div>
        }
        <span className={`absolute top-2 left-2 font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 bg-[var(--color-bg)]/90 ${avail.color}`}>
          {avail.label}
        </span>
      </div>
      <div className="p-4 flex flex-col gap-2 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          {part.reference && (
            <p className="font-mono text-[10px] text-[var(--color-muted)] uppercase tracking-wider">
              Réf. {part.reference}
            </p>
          )}
          {part.position && (
            <span className="font-mono text-[9px] text-[var(--color-accent-2)] uppercase tracking-wider">
              📍 {{
                avant_gauche:   "Av. G",
                avant_droite:   "Av. D",
                arriere_gauche: "Ar. G",
                arriere_droite: "Ar. D",
              }[part.position]}
            </span>
          )}
        </div>
        <h3 className="font-display text-sm uppercase tracking-wider text-[var(--color-text)] group-hover:text-[var(--color-accent)] transition-colors line-clamp-2">{part.name}</h3>
        {part.brand?.name && <p className="text-[var(--color-muted)] text-xs">{part.brand.name}</p>}
        <div className="mt-auto pt-3 border-t border-[var(--color-border)] flex items-center justify-between gap-2">
          <span className="font-display text-lg text-[var(--color-accent)]">
            {part.price.toLocaleString("fr-DZ")} <span className="text-xs font-mono text-[var(--color-muted)]">DA</span>
          </span>
          <button onClick={handleAdd} disabled={adding || part.availability === "rupture"}
            className="px-3 py-1.5 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] disabled:opacity-40 disabled:cursor-not-allowed text-white font-mono text-xs uppercase tracking-wider transition-colors shrink-0">
            {adding ? "…" : "+ Panier"}
          </button>
        </div>
      </div>
    </Link>
  );
};

const FilterSidebar = ({ filters, onChange, onReset }) => (
  <aside className="w-full lg:w-56 shrink-0 flex flex-col gap-6">
    <div className="flex items-center justify-between">
      <span className="font-display text-xs uppercase tracking-widest text-[var(--color-muted)]">Filtres</span>
      <button onClick={onReset} className="font-mono text-[10px] text-[var(--color-accent)] hover:underline uppercase tracking-wider">Réinitialiser</button>
    </div>
    <div className="flex flex-col gap-3">
      <p className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider border-b border-[var(--color-border)] pb-2">Prix (DA)</p>
      <div className="flex gap-2 items-center">
        <input type="number" placeholder="Min" min={0} value={filters.minPrice} onChange={(e) => onChange("minPrice", e.target.value)}
          className="w-full bg-[var(--color-surface)] border border-[var(--color-border)] focus:border-[var(--color-accent)] outline-none px-3 py-2 text-[var(--color-text)] text-xs transition-colors" />
        <span className="text-[var(--color-border)] shrink-0">—</span>
        <input type="number" placeholder="Max" min={0} value={filters.maxPrice} onChange={(e) => onChange("maxPrice", e.target.value)}
          className="w-full bg-[var(--color-surface)] border border-[var(--color-border)] focus:border-[var(--color-accent)] outline-none px-3 py-2 text-[var(--color-text)] text-xs transition-colors" />
      </div>
    </div>
    <div className="flex flex-col gap-3">
      <p className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider border-b border-[var(--color-border)] pb-2">Disponibilité</p>
      {Object.entries(AVAILABILITY_LABELS).map(([key, { label, color }]) => (
        <label key={key} className="flex items-center gap-2 cursor-pointer">
          <input type="radio" name="availability" checked={filters.availability === key}
            onChange={() => onChange("availability", filters.availability === key ? "" : key)} className="accent-[var(--color-accent)]" />
          <span className={`font-mono text-xs uppercase tracking-wider ${color}`}>{label}</span>
        </label>
      ))}
    </div>
    <div className="flex flex-col gap-3">
      <p className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider border-b border-[var(--color-border)] pb-2">Trier par</p>
      {[
        { value: "createdAt-desc", label: "Plus récent"     },
        { value: "price-asc",      label: "Prix croissant"  },
        { value: "price-desc",     label: "Prix décroissant"},
        { value: "name-asc",       label: "Nom A→Z"         },
      ].map(({ value, label }) => (
        <label key={value} className="flex items-center gap-2 cursor-pointer">
          <input type="radio" name="sort" checked={filters.sort === value}
            onChange={() => onChange("sort", value)} className="accent-[var(--color-accent)]" />
          <span className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider">{label}</span>
        </label>
      ))}
    </div>
  </aside>
);

const Parts = () => {
  const { brandId, modelId } = useParams();
  const [searchParams]       = useSearchParams();
  const navigate             = useNavigate();
  const { token }            = useAuth();

  const [parts,      setParts]      = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading,    setLoading]    = useState(true);
  const [cartMsg,    setCartMsg]    = useState("");
  const [filters, setFilters] = useState({
    minPrice: "", maxPrice: "", availability: "",
    search:   searchParams.get("search") || "",
    sort:     "createdAt-desc",
  });

  const buildQueryString = useCallback((page = 1) => {
    const [sort, order] = filters.sort.split("-");
    const p = new URLSearchParams();
    if (brandId)              p.set("brand",        brandId);
    if (modelId)              p.set("model",        modelId);
    if (filters.minPrice)     p.set("minPrice",     filters.minPrice);
    if (filters.maxPrice)     p.set("maxPrice",     filters.maxPrice);
    if (filters.availability) p.set("availability", filters.availability);
    if (filters.search)       p.set("search",       filters.search);
    p.set("sort", sort); p.set("order", order);
    p.set("page", page); p.set("limit", 12);
    return `/parts?${p.toString()}`;
  }, [brandId, modelId, filters]);

  useEffect(() => {
    setLoading(true);
    api.get(buildQueryString(1))
      .then((d) => { setParts(d.parts || []); setPagination(d.pagination || { total: 0, page: 1, totalPages: 1 }); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [buildQueryString]);

  const handleAddToCart = async (partId) => {
    if (!token) { navigate("/login"); return; }
    try {
      await api.post("/cart", { partId, quantity: 1 });
      window.dispatchEvent(new Event("cart-updated"));
      setCartMsg("Ajouté au panier ✓");
    } catch (err) {
      setCartMsg(err.message || "Erreur");
    } finally {
      setTimeout(() => setCartMsg(""), 2500);
    }
  };

  const resetFilters = () => {
    setFilters({ minPrice: "", maxPrice: "", availability: "", search: "", sort: "createdAt-desc" });
  };

  return (
    <main className="flex-1">
      <section className="border-b border-[var(--color-border)] bg-[var(--color-bg)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <nav className="flex items-center gap-2 font-mono text-xs text-[var(--color-muted)] mb-6 flex-wrap">
            <Link to="/" className="hover:text-[var(--color-text)]">Accueil</Link>
            <span className="text-[var(--color-border)]">/</span>
            <Link to="/brands" className="hover:text-[var(--color-text)]">Marques</Link>
            {brandId && modelId && (<><span className="text-[var(--color-border)]">/</span><Link to={`/brands/${brandId}/models`} className="hover:text-[var(--color-text)]">Modèles</Link></>)}
            <span className="text-[var(--color-border)]">/</span>
            <span className="text-[var(--color-accent)]">Pièces</span>
          </nav>
          <h1 className="font-display text-4xl uppercase tracking-tight text-[var(--color-text)]">
            {brandId && modelId ? "Pièces compatibles" : "Catalogue"}
          </h1>
          <div className="mt-5 max-w-md flex gap-0">
            <input type="text" value={filters.search}
              onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
              placeholder="Nom, référence OEM…"
              className="flex-1 bg-[var(--color-surface)] border border-[var(--color-border)] focus:border-[var(--color-accent)] outline-none px-4 py-2.5 text-[var(--color-text)] placeholder-[var(--color-muted)] text-sm transition-colors" />
          </div>
        </div>
      </section>

      {cartMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-[var(--color-surface)] border border-[var(--color-accent)] text-[var(--color-accent)] font-mono text-xs px-5 py-3 uppercase tracking-wider shadow-xl">
          {cartMsg}
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex gap-8 flex-col lg:flex-row">
        <FilterSidebar filters={filters} onChange={(k, v) => setFilters((f) => ({ ...f, [k]: v }))} onReset={resetFilters} />
        <div className="flex-1 min-w-0">
          {!loading && <p className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider mb-6">{pagination.total} résultat{pagination.total > 1 ? "s" : ""}</p>}
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => <div key={i} className="aspect-[3/4] bg-[var(--color-surface)] animate-pulse" />)}
            </div>
          ) : parts.length === 0 ? (
            <div className="border border-dashed border-[var(--color-border)] py-20 text-center">
              <p className="text-[var(--color-muted)] font-mono text-sm">Aucune pièce trouvée.</p>
              <button onClick={resetFilters} className="text-[var(--color-accent)] font-mono text-xs mt-3 hover:underline">Réinitialiser les filtres</button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                {parts.map((part) => <PartCard key={part._id} part={part} onAddToCart={handleAddToCart} />)}
              </div>
              {pagination.totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((p) => (
                    <button key={p} onClick={() => {
                      setLoading(true);
                      api.get(buildQueryString(p)).then((d) => { setParts(d.parts || []); setPagination(d.pagination); }).finally(() => setLoading(false));
                    }}
                      className={`w-9 h-9 font-mono text-xs transition-colors ${p === pagination.page ? "bg-[var(--color-accent)] text-white" : "bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-muted)] hover:border-[var(--color-accent)]"}`}>
                      {p}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
};

export default Parts;