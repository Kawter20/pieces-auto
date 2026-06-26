import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../services/api";

const ModelCard = ({ model, brandId }) => {
  const years = model.yearStart
    ? `${model.yearStart}${model.yearEnd ? ` — ${model.yearEnd}` : " → aujourd'hui"}`
    : null;
  return (
    <Link to={`/brands/${brandId}/models/${model._id}/parts`}
      className="group bg-[var(--color-surface)] border border-[var(--color-border)] hover:border-[var(--color-accent)] p-6 flex flex-col gap-3 transition-all duration-200 hover:-translate-y-0.5">
      <div className="w-0.5 h-8 bg-[var(--color-border)] group-hover:bg-[var(--color-accent)] transition-colors" />
      <div>
        <h3 className="font-display text-lg uppercase tracking-wider text-[var(--color-text)] group-hover:text-[var(--color-accent)] transition-colors">{model.name}</h3>
        {years && <p className="font-mono text-xs text-[var(--color-muted)] mt-1">{years}</p>}
      </div>
      <span className="font-mono text-xs text-[var(--color-border)] group-hover:text-[var(--color-accent)] mt-auto transition-colors">Voir les pièces →</span>
    </Link>
  );
};

const Models = () => {
  const { brandId } = useParams();
  const [brand,   setBrand]   = useState(null);
  const [models,  setModels]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");
  const [search,  setSearch]  = useState("");

  useEffect(() => {
    setLoading(true);
    api.get(`/brands/${brandId}/models`)
      .then((d) => { setBrand(d.brand); setModels(d.models || []); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [brandId]);

  const filtered = models.filter((m) => m.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <main className="flex-1">
      <section className="border-b border-[var(--color-border)] bg-[var(--color-bg)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <nav className="flex items-center gap-2 font-mono text-xs text-[var(--color-muted)] mb-6">
            <Link to="/" className="hover:text-[var(--color-text)]">Accueil</Link>
            <span className="text-[var(--color-border)]">/</span>
            <Link to="/brands" className="hover:text-[var(--color-text)]">Marques</Link>
            <span className="text-[var(--color-border)]">/</span>
            <span className="text-[var(--color-accent)]">{brand || "…"}</span>
          </nav>
          <h1 className="font-display text-4xl md:text-5xl uppercase tracking-tight text-[var(--color-text)]">Modèles disponibles</h1>
          <div className="mt-6 max-w-sm">
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Filtrer un modèle…"
              className="w-full bg-[var(--color-surface)] border border-[var(--color-border)] focus:border-[var(--color-accent)] outline-none px-4 py-2.5 text-[var(--color-text)] placeholder-[var(--color-muted)] text-sm transition-colors" />
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-32 bg-[var(--color-surface)] animate-pulse" />)}
          </div>
        ) : error ? (
          <div className="border border-[var(--color-accent)]/30 bg-[var(--color-accent)]/5 px-6 py-10 text-center">
            <p className="text-[var(--color-accent)] font-mono text-sm">{error}</p>
            <Link to="/brands" className="text-[var(--color-muted)] font-mono text-xs mt-3 inline-block">← Retour aux marques</Link>
          </div>
        ) : filtered.length === 0 ? (
          <div className="border border-dashed border-[var(--color-border)] py-20 text-center">
            <p className="text-[var(--color-muted)] font-mono text-sm">{search ? `Aucun modèle pour "${search}"` : "Aucun modèle disponible."}</p>
          </div>
        ) : (
          <>
            <p className="font-mono text-xs text-[var(--color-muted)] mb-6 uppercase tracking-wider">{filtered.length} modèle{filtered.length > 1 ? "s" : ""}</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {filtered.map((model) => <ModelCard key={model._id} model={model} brandId={brandId} />)}
            </div>
          </>
        )}
      </section>
    </main>
  );
};

export default Models;
