import { useState, useEffect } from "react";
import { useApi } from "../../hooks/useApi";
import { BASE_URL, getImageUrl } from "../../services/api";


const EMPTY = { reference:"", position:"", name:"", description:"", price:"", stock:"", availability:"en_stock", brand:"", models:[], category:"" };
const AVAIL_OPTIONS = [
  { value:"en_stock",     label:"En stock"     },
  { value:"rupture",      label:"Rupture"      },
  { value:"sur_commande", label:"Sur commande" },
];
const POSITION_OPTIONS = [
  { value:"",              label:"— Sans position —"  },
  { value:"avant_gauche",  label:"Avant gauche"       },
  { value:"avant_droite",  label:"Avant droite"       },
  { value:"arriere_gauche",label:"Arrière gauche"     },
  { value:"arriere_droite",label:"Arrière droite"     },
];

const AdminParts = () => {
  const { get, post, put, del } = useApi();
  const [parts,    setParts]    = useState([]);
  const [brands,   setBrands]   = useState([]);
  const [allModels,setAllModels]= useState([]);
  const [cats,     setCats]     = useState([]);
  const [form,     setForm]     = useState(EMPTY);
  const [editing,  setEditing]  = useState(null);
  const [page,     setPage]     = useState(1);
  const [totalPages,setTotalPages]=useState(1);
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);
  const [error,    setError]    = useState("");
  const [search,   setSearch]   = useState("");

  // ── Upload d'images ──────────────────────────────────────────────────────
  const [imageList,    setImageList]    = useState([]); // URLs (uploadées ou externes)
  const [uploading,    setUploading]    = useState(false);
  const [uploadError,  setUploadError]  = useState("");

  const handleFileSelect = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    if (imageList.length + files.length > 5) {
      setUploadError("Maximum 5 images par pièce.");
      return;
    }

    setUploadError("");
    setUploading(true);

    try {
      const formData = new FormData();
      files.forEach((file) => formData.append("images", file));

      const token = localStorage.getItem("token");
      const res = await fetch(`${BASE_URL}/upload`, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${token}`,
  },
  body: formData,
});
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setImageList((prev) => [...prev, ...data.urls]);
    } catch (err) {
      setUploadError(err.message || "Erreur lors de l'upload.");
    } finally {
      setUploading(false);
      e.target.value = ""; // reset l'input file
    }
  };

  const removeImage = (index) => {
    setImageList((prev) => prev.filter((_, i) => i !== index));
  };

  const loadMeta = async () => {
    const [b, c] = await Promise.all([get("/brands"), get("/categories/flat")]);
    setBrands(b.brands || []);
    setCats(c.categories || []);
  };

  const loadParts = (p = 1) => {
    setLoading(true);
    const q = new URLSearchParams({ page: p, limit: 15, ...(search && { search }) });
    get(`/parts?${q}`).then((d) => {
      setParts(d.parts || []);
      setTotalPages(d.pagination?.totalPages || 1);
    }).finally(() => setLoading(false));
  };

  // Charge les modèles quand la marque change
  // Charge les modèles quand la marque change
useEffect(() => {
  if (!form.brand) {
    setAllModels([]);
    return;
  }

  get(`/brands/${form.brand}/models`).then((d) => {
    console.log("MODELS =", d.models); // <-- ajoute cette ligne
    setAllModels(d.models || []);
  });
}, [form.brand]); // eslint-disable-line

  useEffect(() => { loadMeta(); loadParts(1); }, []); // eslint-disable-line
  useEffect(() => { loadParts(page); }, [page]); // eslint-disable-line

  const fc = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(""); setSaving(true);
    try {
      const payload = {
        ...form,
        price:  Number(form.price),
        stock:  Number(form.stock),
        images: imageList,
      };
      await (
  editing
    ? put(`/parts/${editing}`, payload)
    : post("/parts", payload)
);
      setForm(EMPTY); setEditing(null); setImageList([]); loadParts(1);
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  const handleEdit = (p) => {
    setEditing(p._id);
    setForm({
      reference: p.reference, position: p.position || "",
      name: p.name, description: p.description || "",
      price: p.price, stock: p.stock, availability: p.availability,
      brand: p.brand?._id || p.brand,
      models: (p.models || []).map((m) => m._id || m),
      category: p.category?._id || p.category,
    });
    setImageList(p.images || []);
    setUploadError("");
    window.scrollTo(0, 0);
  };
  const handleDelete = async (id) => { if (!confirm("Supprimer cette pièce ?")) return; await del(`/parts/${id}`); loadParts(page); };
  const cancel = () => { setEditing(null); setForm(EMPTY); setImageList([]); setError(""); setUploadError(""); };

  const toggleModel = (id) => {
    setForm((f) => ({
      ...f,
      models: f.models.includes(id) ? f.models.filter((m) => m !== id) : [...f.models, id],
    }));
  };

  const AVAIL_COLORS = { en_stock:"text-emerald-400", rupture:"text-[var(--color-accent)]", sur_commande:"text-[var(--color-accent-2)]" };

  return (
    <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-10 flex flex-col gap-8">
      <div>
        <span className="font-mono text-xs text-[var(--color-accent)] uppercase tracking-widest">Admin</span>
        <h1 className="font-display text-3xl uppercase tracking-tight text-[var(--color-text)] mt-1">Pièces</h1>
      </div>

      {/* Formulaire */}
      <form onSubmit={handleSubmit} className="bg-[var(--color-surface)] border border-[var(--color-border)] p-6 flex flex-col gap-5">
        <h2 className="font-display text-sm uppercase tracking-widest text-[var(--color-text)]">{editing ? "Modifier" : "Ajouter une pièce"}</h2>

        <div className="grid sm:grid-cols-3 gap-4">
          {/* Référence — optionnelle */}
          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider">
              Référence <span className="text-[var(--color-muted)] normal-case">(optionnel)</span>
            </label>
            <input type="text" value={form.reference} placeholder="BM-VL-3201"
              onChange={(e) => fc("reference", e.target.value)}
              className="bg-[var(--color-bg)] border border-[var(--color-border)] focus:border-[var(--color-accent)] outline-none px-4 py-2.5 text-[var(--color-text)] placeholder-[var(--color-muted)] text-sm transition-colors" />
          </div>

          {/* Nom */}
          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider">Nom *</label>
            <input required type="text" value={form.name} placeholder="Vitre avant gauche"
              onChange={(e) => fc("name", e.target.value)}
              className="bg-[var(--color-bg)] border border-[var(--color-border)] focus:border-[var(--color-accent)] outline-none px-4 py-2.5 text-[var(--color-text)] placeholder-[var(--color-muted)] text-sm transition-colors" />
          </div>

          {/* Position — optionnelle */}
          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider">
              Position <span className="text-[var(--color-muted)] normal-case">(optionnel)</span>
            </label>
            <select value={form.position} onChange={(e) => fc("position", e.target.value)}
              className="bg-[var(--color-bg)] border border-[var(--color-border)] focus:border-[var(--color-accent)] outline-none px-4 py-2.5 text-[var(--color-text)] text-sm transition-colors">
              {POSITION_OPTIONS.map(({ value, label }) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
            <p className="font-mono text-[10px] text-[var(--color-muted)]">
              Uniquement pour pièces positionnées (vitres, phares…)
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider">Description</label>
          <textarea rows={2} value={form.description} placeholder="Description optionnelle"
            onChange={(e) => fc("description", e.target.value)}
            className="bg-[var(--color-bg)] border border-[var(--color-border)] focus:border-[var(--color-accent)] outline-none px-4 py-2.5 text-[var(--color-text)] placeholder-[var(--color-muted)] text-sm transition-colors resize-none" />
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider">Prix (DA) *</label>
            <input required type="number" min={0} value={form.price} placeholder="2500"
              onChange={(e) => fc("price", e.target.value)}
              className="bg-[var(--color-bg)] border border-[var(--color-border)] focus:border-[var(--color-accent)] outline-none px-4 py-2.5 text-[var(--color-text)] text-sm transition-colors" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider">Stock</label>
            <input type="number" min={0} value={form.stock} placeholder="0"
              onChange={(e) => fc("stock", e.target.value)}
              className="bg-[var(--color-bg)] border border-[var(--color-border)] focus:border-[var(--color-accent)] outline-none px-4 py-2.5 text-[var(--color-text)] text-sm transition-colors" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider">Disponibilité</label>
            <select value={form.availability} onChange={(e) => fc("availability", e.target.value)}
              className="bg-[var(--color-bg)] border border-[var(--color-border)] focus:border-[var(--color-accent)] outline-none px-4 py-2.5 text-[var(--color-text)] text-sm transition-colors">
              {AVAIL_OPTIONS.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider">Marque *</label>
            <select required value={form.brand} onChange={(e) => fc("brand", e.target.value)}
              className="bg-[var(--color-bg)] border border-[var(--color-border)] focus:border-[var(--color-accent)] outline-none px-4 py-2.5 text-[var(--color-text)] text-sm transition-colors">
              <option value="">Sélectionner…</option>
              {brands.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider">Catégorie *</label>
            <select required value={form.category} onChange={(e) => fc("category", e.target.value)}
              className="bg-[var(--color-bg)] border border-[var(--color-border)] focus:border-[var(--color-accent)] outline-none px-4 py-2.5 text-[var(--color-text)] text-sm transition-colors">
              <option value="">Sélectionner…</option>
              {cats.map((c) => <option key={c._id} value={c._id}>{c.parentCategory ? `↳ ${c.name}` : c.name}</option>)}
            </select>
          </div>
        </div>

        {/* Modèles compatibles (checkboxes) */}
        {allModels.length > 0 && (
          <div className="flex flex-col gap-2">
            <label className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider">Modèles compatibles</label>
            <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto p-3 bg-[var(--color-bg)] border border-[var(--color-border)]">
              {allModels.map((m) => (
                <label key={m._id} className="flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={form.models.includes(m._id)} onChange={() => toggleModel(m._id)} className="accent-[var(--color-accent)]" />
                  <span className="font-mono text-xs text-[var(--color-muted)]">
  {m.name}
  {m.yearStart && (
    <span className="text-[10px] text-[var(--color-border)]">
      {" "}({m.yearStart}
      {m.yearEnd ? ` - ${m.yearEnd}` : " →"})
    </span>
  )}
</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Upload d'images depuis l'ordinateur */}
        <div className="flex flex-col gap-2">
          <label className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider">
            Images (depuis votre PC, max 5)
          </label>

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            multiple
            onChange={handleFileSelect}
            disabled={uploading}
            className="bg-[var(--color-bg)] border border-[var(--color-border)] focus:border-[var(--color-accent)] outline-none px-4 py-2.5 text-[var(--color-muted)] text-sm transition-colors file:mr-3 file:px-3 file:py-1.5 file:bg-[var(--color-accent)] file:text-white file:border-0 file:font-mono file:text-xs file:uppercase file:tracking-wider file:cursor-pointer"
          />

          {uploading && (
            <p className="font-mono text-xs text-[var(--color-accent-2)]">Upload en cours…</p>
          )}
          {uploadError && (
            <p className="font-mono text-xs text-[var(--color-accent)]">{uploadError}</p>
          )}

          {/* Aperçu des images (uploadées + URLs existantes) */}
          {imageList.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-1">
              {imageList.map((src, i) => (
                <div key={i} className="relative w-16 h-16 group">
                  <img src={getImageUrl(src)} alt="" className="w-full h-full object-cover border border-[var(--color-border)]" />
                  <button
                    type="button"
                    onClick={() => removeImage(i)}
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-[var(--color-accent)] text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Fallback : coller des URLs externes directement */}
          <details className="mt-1">
            <summary className="font-mono text-[10px] text-[var(--color-muted)] uppercase tracking-wider cursor-pointer hover:text-[var(--color-text)]">
              Ou coller des URLs externes
            </summary>
            <input
              type="text"
              placeholder="https://…, https://…"
              onBlur={(e) => {
                if (!e.target.value.trim()) return;
                const urls = e.target.value.split(",").map((s) => s.trim()).filter(Boolean);
                setImageList((prev) => [...prev, ...urls]);
                e.target.value = "";
              }}
              className="mt-2 w-full bg-[var(--color-bg)] border border-[var(--color-border)] focus:border-[var(--color-accent)] outline-none px-4 py-2 text-[var(--color-text)] placeholder-[var(--color-muted)] text-xs transition-colors"
            />
          </details>
        </div>

        {error && <p className="bg-[var(--color-accent)]/10 border border-[var(--color-accent)]/30 text-[var(--color-accent)] font-mono text-xs px-4 py-2">{error}</p>}

        <div className="flex gap-3">
          <button type="submit" disabled={saving}
            className="bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] disabled:opacity-50 text-white font-display text-xs uppercase tracking-widest px-6 py-2.5 transition-colors">
            {saving ? "…" : editing ? "Mettre à jour" : "Ajouter"}
          </button>
          {editing && <button type="button" onClick={cancel}
            className="border border-[var(--color-border)] text-[var(--color-muted)] font-display text-xs uppercase tracking-widest px-6 py-2.5 transition-colors">Annuler</button>}
        </div>
      </form>

      {/* Recherche */}
      <div className="flex gap-3">
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && loadParts(1)}
          placeholder="Rechercher une pièce…"
          className="flex-1 bg-[var(--color-surface)] border border-[var(--color-border)] focus:border-[var(--color-accent)] outline-none px-4 py-2.5 text-[var(--color-text)] placeholder-[var(--color-muted)] text-sm transition-colors" />
        <button onClick={() => loadParts(1)}
          className="bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white font-mono text-xs px-5 py-2.5 uppercase tracking-wider transition-colors">
          Chercher
        </button>
      </div>

      {/* Tableau */}
      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] overflow-x-auto">
        {loading ? <div className="h-40 animate-pulse" /> : (
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[var(--color-border)]">
                {["Référence","Nom","Prix","Stock","Dispo","Actions"].map(h => (
                  <th key={h} className="px-4 py-3 font-mono text-[10px] text-[var(--color-muted)] uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {parts.map((p) => (
                <tr key={p._id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-bg)] transition-colors">
                  <td className="px-4 py-3 font-mono text-xs text-[var(--color-muted)]">{p.reference}</td>
                  <td className="px-4 py-3 text-[var(--color-text)] text-sm max-w-[180px] truncate">{p.name}</td>
                  <td className="px-4 py-3 font-display text-sm text-[var(--color-accent)]">{p.price?.toLocaleString("fr-DZ")} DA</td>
                  <td className="px-4 py-3 font-mono text-xs text-[var(--color-muted)]">{p.stock}</td>
                  <td className={`px-4 py-3 font-mono text-[10px] uppercase tracking-wider ${AVAIL_COLORS[p.availability]}`}>
                    {p.availability?.replace("_"," ")}
                  </td>
                  <td className="px-4 py-3 flex gap-3">
                    <button onClick={() => handleEdit(p)} className="font-mono text-xs text-[var(--color-accent-2)] hover:underline uppercase tracking-wider">Éditer</button>
                    <button onClick={() => handleDelete(p._id)} className="font-mono text-xs text-[var(--color-accent)] hover:underline uppercase tracking-wider">Suppr.</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex gap-2 justify-center">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button key={p} onClick={() => setPage(p)}
              className={`w-9 h-9 font-mono text-xs transition-colors ${p === page ? "bg-[var(--color-accent)] text-white" : "bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-muted)] hover:border-[var(--color-accent)]"}`}>
              {p}
            </button>
          ))}
        </div>
      )}
    </main>
  );
};

export default AdminParts;
