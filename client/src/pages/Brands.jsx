import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";

const BRAND_ACCENTS = ["var(--color-accent)","var(--color-accent-2)","var(--color-text)","var(--color-accent)","var(--color-accent-2)","var(--color-text)"];

const BrandCard = ({ brand, index }) => (
  <Link to={`/brands/${brand._id}/models`}
    className="group relative bg-[var(--color-surface)] border border-[var(--color-border)] hover:border-[var(--color-accent)] p-8 flex flex-col items-center justify-center gap-4 transition-all duration-200 hover:-translate-y-0.5 overflow-hidden">
    {brand.logo
      ? <img src={brand.logo} alt={brand.name} className="h-14 w-auto object-contain filter grayscale group-hover:grayscale-0 transition-all duration-300 opacity-70 group-hover:opacity-100" />
      : <span className="font-display text-4xl font-bold tracking-wider transition-colors" style={{ color: BRAND_ACCENTS[index % BRAND_ACCENTS.length] }}>
          {brand.name.slice(0, 3).toUpperCase()}
        </span>
    }
    <div className="text-center">
      <p className="font-display text-sm uppercase tracking-widest text-[var(--color-text)] group-hover:text-[var(--color-accent)] transition-colors">{brand.name}</p>
      {brand.description && <p className="text-[var(--color-muted)] text-xs mt-1 line-clamp-1">{brand.description}</p>}
    </div>
    <span className="font-mono text-xs text-[var(--color-border)] group-hover:text-[var(--color-accent)] transition-colors">Voir les modèles →</span>
  </Link>
);

const Brands = () => {
  const [brands,  setBrands]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");
  const [search,  setSearch]  = useState("");

  useEffect(() => {
  api.get("/brands")
    .then((d) => {
      console.log("Brands API :", d);
      setBrands(d.brands || []);
    })
    .catch((e) => {
      console.log("Erreur API :", e);
      setError(e.message || "Impossible de charger les marques.");
    })
    .finally(() => setLoading(false));
}, []);

  const filtered = brands.filter((b) => b.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <main className="flex-1">
      <section className="border-b border-[var(--color-border)] bg-[var(--color-bg)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-6 h-px bg-[var(--color-accent)]" />
            <span className="font-mono text-xs text-[var(--color-accent)] uppercase tracking-widest">Catalogue</span>
          </div>
          <h1 className="font-display text-4xl md:text-5xl uppercase tracking-tight text-[var(--color-text)]">Marques de véhicules</h1>
          <p className="text-[var(--color-muted)] mt-3 text-sm">Sélectionnez votre marque pour parcourir les modèles compatibles.</p>
          <div className="mt-6 max-w-sm">
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Filtrer par marque…"
              className="w-full bg-[var(--color-surface)] border border-[var(--color-border)] focus:border-[var(--color-accent)] outline-none px-4 py-2.5 text-[var(--color-text)] placeholder-[var(--color-muted)] text-sm transition-colors" />
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {Array.from({ length: 10 }).map((_, i) => <div key={i} className="h-40 bg-[var(--color-surface)] animate-pulse" />)}
          </div>
        ) : error ? (
          <div className="border border-[var(--color-accent)]/30 bg-[var(--color-accent)]/5 px-6 py-10 text-center">
            <p className="text-[var(--color-accent)] font-mono text-sm">{error}</p>
            <p className="text-[var(--color-muted)] font-mono text-xs mt-2">Vérifiez que le serveur tourne sur le port 5000.</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="border border-dashed border-[var(--color-border)] py-20 text-center">
            <p className="text-[var(--color-muted)] font-mono text-sm">{search ? `Aucune marque pour "${search}"` : "Aucune marque disponible."}</p>
          </div>
        ) : (
          <>
            <p className="font-mono text-xs text-[var(--color-muted)] mb-6 uppercase tracking-wider">{filtered.length} marque{filtered.length > 1 ? "s" : ""}</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {filtered.map((brand, i) => <BrandCard key={brand._id} brand={brand} index={i} />)}
            </div>
          </>
        )}
      </section>
    </main>
  );
};

export default Brands;
