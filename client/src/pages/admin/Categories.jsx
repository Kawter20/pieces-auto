import { useState, useEffect } from "react";
import { useApi } from "../../hooks/useApi";

const EMPTY = { name: "", parentCategory: "" };

const AdminCategories = () => {
  const { get, post, put, del } = useApi();
  const [cats,    setCats]    = useState([]);
  const [form,    setForm]    = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving,  setSaving]  = useState(false);
  const [error,   setError]   = useState("");

  const load = () => get("/api/categories/flat")
    .then((d) => setCats(d.categories || []))
    .finally(() => setLoading(false));

  useEffect(() => { load(); }, []); // eslint-disable-line

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(""); setSaving(true);
    try {
      // Le slug est maintenant généré automatiquement côté serveur
      const payload = {
        name:           form.name.trim(),
        parentCategory: form.parentCategory || undefined,
      };
      const res  = editing
        ? await put(`/api/categories/${editing}`, payload)
        : await post("/api/categories", payload);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setForm(EMPTY); setEditing(null); load();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  const handleEdit = (c) => {
    setEditing(c._id);
    setForm({ name: c.name, parentCategory: c.parentCategory?._id || "" });
  };

  const handleDelete = async (id) => {
    if (!confirm("Supprimer cette catégorie ?")) return;
    const res  = await del(`/api/categories/${id}`);
    const data = await res.json();
    if (!res.ok) { alert(data.message); return; }
    load();
  };

  const cancel = () => { setEditing(null); setForm(EMPTY); setError(""); };

  // Catégories principales uniquement (pour le select parent)
  const parents = cats.filter((c) => !c.parentCategory);

  const inputCls = "bg-[var(--color-bg)] border border-[var(--color-border)] focus:border-[var(--color-accent)] outline-none px-4 py-2.5 text-[var(--color-text)] placeholder-[var(--color-muted)] text-sm transition-colors w-full";

  return (
    <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-10 flex flex-col gap-8">

      <div>
        <span className="font-mono text-xs text-[var(--color-accent)] uppercase tracking-widest">Admin</span>
        <h1 className="font-display text-3xl uppercase tracking-tight text-[var(--color-text)] mt-1">Catégories</h1>
        <p className="text-[var(--color-muted)] text-sm mt-1">
          Organisez vos pièces en catégories et sous-catégories (max 2 niveaux).
        </p>
      </div>

      {/* Formulaire */}
      <form onSubmit={handleSubmit} className="bg-[var(--color-surface)] border border-[var(--color-border)] p-6 flex flex-col gap-4">
        <h2 className="font-display text-sm uppercase tracking-widest text-[var(--color-text)]">
          {editing ? "Modifier la catégorie" : "Ajouter une catégorie"}
        </h2>

        <div className="grid sm:grid-cols-2 gap-4">
          {/* Nom */}
          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider">
              Nom <span className="text-[var(--color-accent)]">*</span>
            </label>
            <input required type="text" value={form.name}
              placeholder="Ex : Extérieur, Phares & feux…"
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className={inputCls} />
            <p className="font-mono text-[10px] text-[var(--color-muted)]">
              Le slug est généré automatiquement depuis le nom
            </p>
          </div>

          {/* Catégorie parente */}
          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider">
              Catégorie parente
            </label>
            <select value={form.parentCategory}
              onChange={(e) => setForm((f) => ({ ...f, parentCategory: e.target.value }))}
              className={inputCls}>
              <option value="">— Catégorie principale —</option>
              {parents.map((p) => (
                <option key={p._id} value={p._id}>{p.name}</option>
              ))}
            </select>
            <p className="font-mono text-[10px] text-[var(--color-muted)]">
              Vide = catégorie principale · Sinon = sous-catégorie
            </p>
          </div>
        </div>

        {error && (
          <p className="bg-[var(--color-accent)]/10 border border-[var(--color-accent)]/30 text-[var(--color-accent)] font-mono text-xs px-4 py-2">
            {error}
          </p>
        )}

        <div className="flex gap-3">
          <button type="submit" disabled={saving}
            className="bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] disabled:opacity-50 text-white font-display text-xs uppercase tracking-widest px-6 py-2.5 transition-colors">
            {saving ? "…" : editing ? "Mettre à jour" : "Ajouter"}
          </button>
          {editing && (
            <button type="button" onClick={cancel}
              className="border border-[var(--color-border)] text-[var(--color-muted)] font-display text-xs uppercase tracking-widest px-6 py-2.5 transition-colors">
              Annuler
            </button>
          )}
        </div>
      </form>

      {/* Tableau */}
      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] overflow-x-auto">
        {loading ? (
          <div className="h-32 animate-pulse" />
        ) : cats.length === 0 ? (
          <p className="text-center text-[var(--color-muted)] font-mono text-xs py-12">
            Aucune catégorie. Ajoutez-en une ci-dessus.
          </p>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[var(--color-border)]">
                {["Nom", "Type", "Actions"].map((h) => (
                  <th key={h} className="px-4 py-3 font-mono text-[10px] text-[var(--color-muted)] uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cats.map((c) => (
                <tr key={c._id}
                  className={`border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-bg)] transition-colors ${
                    editing === c._id ? "bg-[var(--color-accent)]/5" : ""
                  }`}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {c.parentCategory && (
                        <span className="text-[var(--color-border)] font-mono text-xs">└</span>
                      )}
                      <span className="text-[var(--color-text)] text-sm font-display uppercase tracking-wider">
                        {c.name}
                      </span>
                    </div>
                    {c.parentCategory && (
                      <p className="font-mono text-[10px] text-[var(--color-muted)] ml-4 mt-0.5">
                        sous {c.parentCategory.name}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 border ${
                      c.parentCategory
                        ? "text-[var(--color-accent-2)] border-[var(--color-accent-2)]/30"
                        : "text-[var(--color-accent)] border-[var(--color-accent)]/30"
                    }`}>
                      {c.parentCategory ? "Sous-catégorie" : "Principale"}
                    </span>
                  </td>
                  <td className="px-4 py-3 flex gap-3">
                    <button onClick={() => handleEdit(c)}
                      className="font-mono text-xs text-[var(--color-accent-2)] hover:underline uppercase tracking-wider">
                      Éditer
                    </button>
                    <button onClick={() => handleDelete(c._id)}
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
    </main>
  );
};

export default AdminCategories;
