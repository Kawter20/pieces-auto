import { useState, useEffect } from "react";
import { useApi } from "../../hooks/useApi";

// ─── Page combinée Marques + Modèles ─────────────────────────────────────────
const AdminBrands = () => {
  const { get, post, put, del } = useApi();

  // ── Marques ──────────────────────────────────────────────────────────────
  const [brands,       setBrands]       = useState([]);
  const [brandForm,    setBrandForm]    = useState({ name: "" });
  const [editingBrand, setEditingBrand] = useState(null);
  const [brandError,   setBrandError]   = useState("");
  const [brandSaving,  setBrandSaving]  = useState(false);
  const [brandLoading, setBrandLoading] = useState(true);
  const [brandSearch,  setBrandSearch]  = useState("");

  // ── Modèles ──────────────────────────────────────────────────────────────
  const [selectedBrand, setSelectedBrand] = useState(null);
  const [models,        setModels]        = useState([]);
  const [modelForm,     setModelForm]     = useState({ name: "", yearStart: "" });
  const [editingModel,  setEditingModel]  = useState(null);
  const [modelError,    setModelError]    = useState("");
  const [modelSaving,   setModelSaving]   = useState(false);
  const [modelLoading,  setModelLoading]  = useState(false);

  // ── Chargement marques ────────────────────────────────────────────────────
  const loadBrands = () => {
    setBrandLoading(true);
    get("/api/brands")
      .then((d) => setBrands(d.brands || []))
      .finally(() => setBrandLoading(false));
  };

  useEffect(() => { loadBrands(); }, []); // eslint-disable-line

  // ── Chargement modèles quand une marque est sélectionnée ──────────────────
  const loadModels = (brandId) => {
    setModelLoading(true);
    get(`/api/brands/${brandId}/models`)
      .then((d) => setModels(d.models || []))
      .catch(() => setModels([]))
      .finally(() => setModelLoading(false));
  };

  const selectBrand = (brand) => {
    setSelectedBrand(brand);
    setModels([]);
    setModelForm({ name: "", yearStart: "" });
    setEditingModel(null);
    setModelError("");
    loadModels(brand._id);
  };

  // ── CRUD Marques ──────────────────────────────────────────────────────────
  const handleBrandSubmit = async (e) => {
    e.preventDefault();
    setBrandError(""); setBrandSaving(true);
    try {
      const res  = editingBrand
        ? await put(`/api/brands/${editingBrand}`, brandForm)
        : await post("/api/brands", brandForm);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setBrandForm({ name: "" });
      setEditingBrand(null);
      loadBrands();
      if (editingBrand && selectedBrand?._id === editingBrand) {
        setSelectedBrand((prev) => ({ ...prev, name: brandForm.name }));
      }
    } catch (err) { setBrandError(err.message); }
    finally { setBrandSaving(false); }
  };

  const handleBrandEdit = (b) => {
    setEditingBrand(b._id);
    setBrandForm({ name: b.name });
  };

  const handleBrandDelete = async (id) => {
    if (!confirm("Supprimer cette marque ? Ses modèles liés empêcheront la suppression.")) return;
    const res  = await del(`/api/brands/${id}`);
    const data = await res.json();
    if (!res.ok) { alert(data.message); return; }
    if (selectedBrand?._id === id) { setSelectedBrand(null); setModels([]); }
    loadBrands();
  };

  // ── CRUD Modèles ──────────────────────────────────────────────────────────
  const handleModelSubmit = async (e) => {
    e.preventDefault();
    setModelError(""); setModelSaving(true);
    try {
      const payload = {
        name:      modelForm.name,
        brandId:   selectedBrand._id,
        yearStart: modelForm.yearStart || undefined,
      };
      const res  = editingModel
        ? await put(`/api/models/${editingModel}`, payload)
        : await post("/api/models", payload);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setModelForm({ name: "", yearStart: "" });
      setEditingModel(null);
      loadModels(selectedBrand._id);
      loadBrands();
    } catch (err) { setModelError(err.message); }
    finally { setModelSaving(false); }
  };

  const handleModelEdit = (m) => {
    setEditingModel(m._id);
    setModelForm({ name: m.name, yearStart: m.yearStart || "" });
  };

  const handleModelDelete = async (id) => {
    if (!confirm("Supprimer ce modèle ?")) return;
    const res  = await del(`/api/models/${id}`);
    const data = await res.json();
    if (!res.ok) { alert(data.message); return; }
    loadModels(selectedBrand._id);
    loadBrands();
  };

  // ── Filtrage marques ──────────────────────────────────────────────────────
  const filteredBrands = brands.filter((b) =>
    b.name.toLowerCase().includes(brandSearch.toLowerCase())
  );

  // ── Styles communs ────────────────────────────────────────────────────────
  const inputCls = "bg-[var(--color-bg)] border border-[var(--color-border)] focus:border-[var(--color-accent)] outline-none px-3 py-2.5 text-[var(--color-text)] placeholder-[var(--color-muted)] text-sm transition-colors w-full";

  return (
    <main className="flex-1 px-4 sm:px-6 py-8 flex flex-col gap-6 max-w-7xl mx-auto">

      {/* En-tête */}
      <div>
        <span className="font-mono text-xs text-[var(--color-accent)] uppercase tracking-widest">Admin</span>
        <h1 className="font-display text-3xl uppercase tracking-tight text-[var(--color-text)] mt-1">
          Marques & Modèles
        </h1>
      </div>

      {/* ── Layout 2 colonnes ─────────────────────────────────────────── */}
      <div className="grid lg:grid-cols-[340px_1fr] gap-6 items-start">

        {/* ══ COLONNE GAUCHE : Marques ══════════════════════════════════ */}
        <div className="flex flex-col gap-4">

          {/* Formulaire marque */}
          <form onSubmit={handleBrandSubmit}
            className="bg-[var(--color-surface)] border border-[var(--color-border)] p-5 flex flex-col gap-3">
            <h2 className="font-display text-xs uppercase tracking-widest text-[var(--color-text)]">
              {editingBrand ? "Modifier la marque" : "Nouvelle marque"}
            </h2>
            <input type="text" required placeholder="Nom de la marque"
              value={brandForm.name}
              onChange={(e) => setBrandForm({ name: e.target.value })}
              className={inputCls}
            />
            {brandError && (
              <p className="font-mono text-xs text-[var(--color-accent)] bg-[var(--color-accent)]/10 border border-[var(--color-accent)]/30 px-3 py-2">
                {brandError}
              </p>
            )}
            <div className="flex gap-2">
              <button type="submit" disabled={brandSaving}
                className="flex-1 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] disabled:opacity-50 text-white font-display text-xs uppercase tracking-widest py-2.5 transition-colors">
                {brandSaving ? "…" : editingBrand ? "Mettre à jour" : "Ajouter"}
              </button>
              {editingBrand && (
                <button type="button"
                  onClick={() => { setEditingBrand(null); setBrandForm({ name: "" }); setBrandError(""); }}
                  className="px-4 border border-[var(--color-border)] text-[var(--color-muted)] font-display text-xs uppercase tracking-wider transition-colors hover:border-[var(--color-muted)]">
                  Annuler
                </button>
              )}
            </div>
          </form>

          {/* Recherche */}
          <input type="text" placeholder="Rechercher une marque…"
            value={brandSearch}
            onChange={(e) => setBrandSearch(e.target.value)}
            className={inputCls}
          />

          {/* Liste marques */}
          <div className="bg-[var(--color-surface)] border border-[var(--color-border)] overflow-hidden">
            {brandLoading ? (
              <div className="h-32 animate-pulse" />
            ) : filteredBrands.length === 0 ? (
              <p className="text-center text-[var(--color-muted)] font-mono text-xs py-8">
                {brandSearch ? "Aucun résultat" : "Aucune marque"}
              </p>
            ) : (
              <div className="divide-y divide-[var(--color-border)]">
                {filteredBrands.map((b) => (
                  <div key={b._id}
                    onClick={() => selectBrand(b)}
                    className={`flex items-center justify-between px-4 py-3 cursor-pointer transition-colors ${
                      selectedBrand?._id === b._id
                        ? "bg-[var(--color-accent)]/10 border-l-2 border-[var(--color-accent)]"
                        : "hover:bg-[var(--color-bg)]"
                    }`}>
                    <div className="flex items-center gap-3 min-w-0">
                      <span className={`w-8 h-8 flex items-center justify-center font-display text-xs shrink-0 ${
                        selectedBrand?._id === b._id
                          ? "bg-[var(--color-accent)] text-white"
                          : "bg-[var(--color-bg)] text-[var(--color-accent)] border border-[var(--color-border)]"
                      }`}>
                        {b.name.slice(0, 2).toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <p className="font-display text-sm uppercase tracking-wider text-[var(--color-text)] truncate">
                          {b.name}
                        </p>
                        <p className="font-mono text-[10px] text-[var(--color-muted)]">
                          {b.modelsCount || 0} modèle{b.modelsCount !== 1 ? "s" : ""}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2 shrink-0 ml-2">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleBrandEdit(b); }}
                        className="font-mono text-[10px] text-[var(--color-accent-2)] hover:underline uppercase tracking-wider">
                        ✎
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleBrandDelete(b._id); }}
                        className="font-mono text-[10px] text-[var(--color-accent)] hover:underline uppercase tracking-wider">
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ══ COLONNE DROITE : Modèles ══════════════════════════════════ */}
        <div className="flex flex-col gap-4">

          {!selectedBrand ? (
            <div className="border border-dashed border-[var(--color-border)] flex flex-col items-center justify-center py-24 gap-3">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-[var(--color-border)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z" />
              </svg>
              <p className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider text-center">
                Sélectionnez une marque<br />pour gérer ses modèles
              </p>
            </div>
          ) : (
            <>
              {/* Header marque sélectionnée */}
              <div className="bg-[var(--color-surface)] border border-[var(--color-accent)]/30 px-5 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 flex items-center justify-center bg-[var(--color-accent)] text-white font-display text-xs">
                    {selectedBrand.name.slice(0, 2).toUpperCase()}
                  </span>
                  <div>
                    <p className="font-display text-sm uppercase tracking-wider text-[var(--color-text)]">
                      {selectedBrand.name}
                    </p>
                    <p className="font-mono text-[10px] text-[var(--color-accent)]">
                      {models.length} modèle{models.length !== 1 ? "s" : ""}
                    </p>
                  </div>
                </div>
                <button onClick={() => { setSelectedBrand(null); setModels([]); }}
                  className="font-mono text-[10px] text-[var(--color-muted)] hover:text-[var(--color-text)] uppercase tracking-wider transition-colors">
                  ✕ Fermer
                </button>
              </div>

              {/* Formulaire modèle */}
              <form onSubmit={handleModelSubmit}
                className="bg-[var(--color-surface)] border border-[var(--color-border)] p-5 flex flex-col gap-3">
                <h2 className="font-display text-xs uppercase tracking-widest text-[var(--color-text)]">
                  {editingModel ? "Modifier le modèle" : `Ajouter un modèle — ${selectedBrand.name}`}
                </h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  <input type="text" required placeholder="Nom du modèle (ex: Série 3)"
                    value={modelForm.name}
                    onChange={(e) => setModelForm((f) => ({ ...f, name: e.target.value }))}
                    className={inputCls}
                  />
                  {/* ← Changé de type="number" en type="text" */}
                  <input type="text" placeholder="Année début (ex: 2018)"
                    value={modelForm.yearStart}
                    onChange={(e) => setModelForm((f) => ({ ...f, yearStart: e.target.value }))}
                    className={inputCls}
                  />
                </div>
                {modelError && (
                  <p className="font-mono text-xs text-[var(--color-accent)] bg-[var(--color-accent)]/10 border border-[var(--color-accent)]/30 px-3 py-2">
                    {modelError}
                  </p>
                )}
                <div className="flex gap-2">
                  <button type="submit" disabled={modelSaving}
                    className="flex-1 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] disabled:opacity-50 text-white font-display text-xs uppercase tracking-widest py-2.5 transition-colors">
                    {modelSaving ? "…" : editingModel ? "Mettre à jour" : "Ajouter le modèle"}
                  </button>
                  {editingModel && (
                    <button type="button"
                      onClick={() => { setEditingModel(null); setModelForm({ name: "", yearStart: "" }); setModelError(""); }}
                      className="px-4 border border-[var(--color-border)] text-[var(--color-muted)] font-display text-xs uppercase tracking-wider transition-colors hover:border-[var(--color-muted)]">
                      Annuler
                    </button>
                  )}
                </div>
              </form>

              {/* Liste modèles */}
              <div className="bg-[var(--color-surface)] border border-[var(--color-border)] overflow-hidden">
                {modelLoading ? (
                  <div className="h-24 animate-pulse" />
                ) : models.length === 0 ? (
                  <p className="text-center text-[var(--color-muted)] font-mono text-xs py-10">
                    Aucun modèle pour cette marque.
                  </p>
                ) : (
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-[var(--color-border)]">
                        {["Modèle", "Année", "Actions"].map((h) => (
                          <th key={h} className="px-4 py-3 font-mono text-[10px] text-[var(--color-muted)] uppercase tracking-wider">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {models.map((m) => (
                        <tr key={m._id}
                          className={`border-b border-[var(--color-border)] last:border-0 transition-colors ${
                            editingModel === m._id ? "bg-[var(--color-accent)]/5" : "hover:bg-[var(--color-bg)]"
                          }`}>
                          <td className="px-4 py-3 font-display text-sm uppercase tracking-wider text-[var(--color-text)]">
                            {m.name}
                          </td>
                          <td className="px-4 py-3 font-mono text-xs text-[var(--color-muted)]">
                            {m.yearStart ? `${m.yearStart} →` : "—"}
                          </td>
                          <td className="px-4 py-3 flex gap-3">
                            <button onClick={() => handleModelEdit(m)}
                              className="font-mono text-xs text-[var(--color-accent-2)] hover:underline uppercase tracking-wider">
                              Éditer
                            </button>
                            <button onClick={() => handleModelDelete(m._id)}
                              className="font-mono text-xs text-[var(--color-accent)] hover:underline uppercase tracking-wider">
                              Suppr.
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
};

export default AdminBrands;