import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../services/api";
import {  getImageUrl } from "../services/api";

// Icônes SVG inline pour les catégories
const IconExterior = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.4}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
  </svg>
);
const IconInterior = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.4}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 17.25v1.007a3 3 0 01-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0115 18.257V17.25m6-12V15a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 15V5.25m18 0A2.25 2.25 0 0018.75 3H5.25A2.25 2.25 0 003 5.25m18 0H3" />
  </svg>
);
const IconAccessory = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.4}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 11-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 004.486-6.336l-3.276 3.277a3.004 3.004 0 01-2.25-2.25l3.276-3.276a4.5 4.5 0 00-6.336 4.486c.091 1.076-.071 2.264-.904 2.95l-.102.085m-1.745 1.437L5.909 7.5H4.5L2.25 3.75l1.5-1.5L7.5 4.5v1.409l4.26 4.26m-1.745 1.437l1.745-1.437m6.615 8.206L15.75 15.75M4.867 19.125h.008v.008h-.008v-.008z" />
  </svg>
);

const CATEGORIES = [
  { slug: "exterieur",   label: "Extérieur",    desc: "Carrosserie, vitres, phares, rétroviseurs",    Icon: IconExterior,  accent: "var(--color-accent)" },
  { slug: "interieur",   label: "Intérieur",    desc: "Tableau de bord, sièges, tapis, climatisation", Icon: IconInterior,  accent: "var(--color-accent-2)" },
  { slug: "accessoires", label: "Accessoires",  desc: "Entretien, électronique, attelage, sécurité",  Icon: IconAccessory, accent: "var(--color-muted)" },
];

// Logos de marques sous forme de sigles (en l'absence d'images réelles)
const BRAND_COLORS = ["var(--color-accent)","var(--color-accent-2)","var(--color-text)","var(--color-accent)","var(--color-accent-2)","var(--color-text)"];

const AVAILABILITY_LABELS = {
  en_stock:     { label: "En stock",     color: "text-emerald-400" },
  rupture:      { label: "Rupture",      color: "text-[var(--color-accent)]"  },
  sur_commande: { label: "Sur commande", color: "text-[var(--color-accent-2)]"  },
};

const BrandCard = ({ brand, index }) => (
  <Link
    to={`/brands/${brand._id}/models`}
    className="group flex flex-col items-center justify-center gap-3 bg-[var(--color-surface)] border border-[var(--color-border)] hover:border-[var(--color-accent)] p-6 transition-all duration-200 hover:-translate-y-0.5"
  >
    {brand.logo ? (
      <img src={brand.logo} alt={brand.name} className="h-10 w-auto object-contain filter grayscale group-hover:grayscale-0 transition-all" />
    ) : (
      <span
        className="font-display text-2xl font-bold tracking-wider"
        style={{ color: BRAND_COLORS[index % BRAND_COLORS.length] }}
      >
        {brand.name.slice(0, 3).toUpperCase()}
      </span>
    )}
    <span className="font-display text-xs uppercase tracking-widest text-[var(--color-muted)] group-hover:text-[var(--color-text)] transition-colors">
      {brand.name}
    </span>
  </Link>
);

// ── Carte pièce (version compacte pour la page d'accueil) ─────────────────────
const FeaturedPartCard = ({ part }) => {
  const avail = AVAILABILITY_LABELS[part.availability] || AVAILABILITY_LABELS.en_stock;
  return (
    <Link to={`/parts/${part._id}`}
      className="group bg-[var(--color-surface)] border border-[var(--color-border)] hover:border-[var(--color-accent)] flex flex-col transition-all duration-200 overflow-hidden hover:-translate-y-0.5">
      <div className="aspect-[4/3] bg-[var(--color-bg)] overflow-hidden relative">
        {part.images?.[0] ? (
          <img src={imageUrl(part.images[0])} alt={part.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-[var(--color-border)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5M4.5 3h15A1.5 1.5 0 0121 4.5v15a1.5 1.5 0 01-1.5 1.5h-15A1.5 1.5 0 013 19.5v-15A1.5 1.5 0 014.5 3z" />
            </svg>
          </div>
        )}
        <span className={`absolute top-2 left-2 font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 bg-[var(--color-bg)]/90 ${avail.color}`}>
          {avail.label}
        </span>
      </div>
      <div className="p-4 flex flex-col gap-1.5">
        {part.brand?.name && (
          <p className="font-mono text-[10px] text-[var(--color-muted)] uppercase tracking-wider">{part.brand.name}</p>
        )}
        <h3 className="font-display text-sm uppercase tracking-wider text-[var(--color-text)] group-hover:text-[var(--color-accent)] transition-colors line-clamp-2">
          {part.name}
        </h3>
        <span className="font-display text-lg text-[var(--color-accent)] mt-1">
          {part.price.toLocaleString("fr-DZ")} <span className="text-xs font-mono text-[var(--color-muted)]">DA</span>
        </span>
      </div>
    </Link>
  );
};

const Home = () => {
  const navigate = useNavigate();
  const [brands,  setBrands]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState("");

  const [featuredParts,   setFeaturedParts]   = useState([]);
  const [partsLoading,    setPartsLoading]    = useState(true);

  useEffect(() => {
    fetch("https://pieces-auto-2.onrender.com/api/brands")
      .then((r) => r.json())
      .then((d) => setBrands(d.brands || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetch("https://pieces-auto-2.onrender.com/api/parts?limit=4&sort=createdAt&order=desc")
      .then((r) => r.json())
      .then((d) => setFeaturedParts(d.parts || []))
      .catch(() => {})
      .finally(() => setPartsLoading(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) navigate(`/search?q=${encodeURIComponent(search.trim())}`);
  };

  return (
    <main className="flex-1">

      {/* ── HERO ────────────────────────────────────────────────────── */}
      <section className="relative bg-[var(--color-bg)] border-b border-[var(--color-border)] overflow-hidden min-h-[520px]">
        {/* Grille décorative en fond */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(var(--color-text) 1px, transparent 1px), linear-gradient(90deg, var(--color-text) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 md:py-20 grid md:grid-cols-2 gap-10 items-center">

          {/* ── Colonne gauche : texte ─────────────────────────────── */}
          <div>
            <div className="flex items-center gap-3 mb-6">
              <span className="w-3 h-3 rounded-full bg-[var(--color-accent)] shrink-0" />
              <span className="font-mono text-xs text-[var(--color-accent)] uppercase tracking-widest">
                Catalogue 2026 — Réf. multi-constructeurs
              </span>
            </div>

            <h1 className="font-display text-5xl md:text-6xl uppercase leading-none tracking-tight text-[var(--color-text)]">
              La pièce exacte,{" "}
              <br />
              pour <span className="text-[var(--color-accent)]">chaque</span> véhicule.
            </h1>

            <p className="mt-6 text-[var(--color-muted)] text-sm max-w-md leading-relaxed">
              Vitrage, rétroviseurs, optiques, carrosserie, intérieur — sélectionnez
              la marque et le modèle pour accéder aux références compatibles.
            </p>

            <form onSubmit={handleSearch} className="mt-8 flex gap-0 max-w-md">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Nom, référence, marque…"
                className="flex-1 bg-[var(--color-surface)] border border-[var(--color-border)] focus:border-[var(--color-accent)] outline-none px-5 py-3 text-[var(--color-text)] placeholder-[var(--color-muted)] text-sm transition-colors"
              />
              <button type="submit"
                className="bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white px-5 py-3 font-display text-sm uppercase tracking-wider transition-colors shrink-0">
                Chercher
              </button>
            </form>

            <div className="mt-8 flex gap-6">
              <Link to="/brands"
                className="px-6 py-3 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white font-display text-xs uppercase tracking-widest transition-colors">
                Choisir une marque
              </Link>
              <Link to="/parts"
                className="px-6 py-3 border border-[var(--color-border)] hover:border-[var(--color-accent)] text-[var(--color-muted)] hover:text-[var(--color-text)] font-display text-xs uppercase tracking-widest transition-colors">
                Voir catégories
              </Link>
            </div>

            {/* Stats */}
            <div className="mt-10 flex gap-8">
              {[
                { value: "500+", label: "Références" },
                { value: "58",   label: "Wilayas"    },
                { value: "24h",  label: "Délai moyen"},
              ].map(({ value, label }) => (
                <div key={label}>
                  <p className="font-display text-2xl text-[var(--color-accent)]">{value}</p>
                  <p className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider mt-0.5">{label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* ── Colonne droite : diagramme voiture numérotée ───────── */}
          <div className="relative bg-[var(--color-surface)] border border-[var(--color-border)] overflow-hidden">
            {/* Grille de fond */}
            <div className="absolute inset-0 opacity-[0.04]"
              style={{
                backgroundImage: "linear-gradient(var(--color-text) 1px, transparent 1px), linear-gradient(90deg, var(--color-text) 1px, transparent 1px)",
                backgroundSize: "30px 30px",
              }}
            />

            {/* SVG voiture */}
            <svg viewBox="0 0 620 360" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto relative z-10 px-4 py-6">

              {/* Corps voiture */}
              <g stroke="var(--color-text)" strokeWidth="1.8" fill="none" opacity="0.75">
                {/* Toit */}
                <path d="M 195 148 L 245 100 L 390 96 L 455 132 L 510 136" strokeLinecap="round" />
                {/* Montant B */}
                <line x1="358" y1="98" x2="356" y2="172" strokeDasharray="3 2" opacity="0.5" />
                {/* Corps */}
                <path d="M 90 180 L 105 148 L 195 148 L 195 172 L 510 172 L 540 180 L 548 210 L 90 210 Z" strokeLinejoin="round" />
                {/* Porte AV */}
                <line x1="195" y1="172" x2="195" y2="210" />
                {/* Poignée AV */}
                <line x1="220" y1="191" x2="248" y2="191" />
                {/* Porte AR */}
                <line x1="356" y1="172" x2="356" y2="210" />
                {/* Poignée AR */}
                <line x1="380" y1="191" x2="408" y2="191" />
              </g>

              {/* Phare AV */}
              <g stroke="var(--color-text)" strokeWidth="1.6" fill="none" opacity="0.75">
                <rect x="78" y="178" width="16" height="11" rx="2" />
                <line x1="84" y1="178" x2="84" y2="189" />
              </g>

              {/* Phare AR */}
              <g stroke="var(--color-text)" strokeWidth="1.6" fill="none" opacity="0.75">
                <rect x="544" y="178" width="16" height="11" rx="2" />
                <line x1="552" y1="178" x2="552" y2="189" />
              </g>

              {/* Rétroviseur */}
              <g stroke="var(--color-text)" strokeWidth="1.6" fill="none" opacity="0.75">
                <rect x="178" y="152" width="14" height="9" rx="2" />
              </g>

              {/* Roue AV */}
              <circle cx="200" cy="234" r="36" stroke="var(--color-text)" strokeWidth="1.8" fill="none" opacity="0.75"/>
              <circle cx="200" cy="234" r="15" stroke="var(--color-text)" strokeWidth="1.2" fill="none" opacity="0.45"/>

              {/* Roue AR */}
              <circle cx="450" cy="234" r="36" stroke="var(--color-text)" strokeWidth="1.8" fill="none" opacity="0.75"/>
              <circle cx="450" cy="234" r="15" stroke="var(--color-text)" strokeWidth="1.2" fill="none" opacity="0.45"/>

              {/* Sol */}
              <line x1="50" y1="270" x2="590" y2="270" stroke="var(--color-border)" strokeWidth="1" />

              {/* Points numérotés */}
              {[
                { n:"01", x:555, y:183, lx1:544, ly1:183, lx2:530, ly2:183 },  // Phares AR (droite)
                { n:"02", x:260, y:72,  lx1:260, ly1:87,  lx2:260, ly2:103 },  // Rétroviseurs (haut)
                { n:"03", x:370, y:72,  lx1:370, ly1:87,  lx2:370, ly2:98  },  // Vitres (haut)
                { n:"04", x:65,  y:210, lx1:80,  ly1:207, lx2:88,  ly2:207 },  // Pare-chocs (gauche)
                { n:"05", x:200, y:300, lx1:200, ly1:285, lx2:200, ly2:270 },  // Jantes AV (bas)
                { n:"06", x:450, y:300, lx1:450, ly1:285, lx2:450, ly2:270 },  // Carrosserie / Jantes AR (bas)
              ].map(({ n, x, y, lx1, ly1, lx2, ly2 }) => (
                <g key={n}>
                  <line x1={lx1} y1={ly1} x2={lx2} y2={ly2}
                    stroke="var(--color-accent)" strokeWidth="1.2" strokeDasharray="3 2" />
                  <circle cx={x} cy={y} r="15" fill="var(--color-bg)" stroke="var(--color-accent)" strokeWidth="1.8" />
                  <text x={x} y={y + 4} textAnchor="middle"
                    fill="var(--color-accent)" fontSize="9" fontFamily="JetBrains Mono, monospace" fontWeight="600">
                    {n}
                  </text>
                </g>
              ))}
            </svg>

            {/* Légende sous la voiture */}
            <div className="border-t border-[var(--color-border)] grid grid-cols-2 gap-0 relative z-10">
              {[
                { n:"01", label:"Phares & feux"  },
                { n:"02", label:"Rétroviseurs"   },
                { n:"03", label:"Vitres"          },
                { n:"04", label:"Pare-chocs"      },
                { n:"05", label:"Jantes"          },
                { n:"06", label:"Carrosserie"     },
              ].map(({ n, label }) => (
                <Link key={n} to="/parts"
                  className="flex items-center gap-2 px-4 py-2.5 border-r border-b border-[var(--color-border)] hover:bg-[var(--color-bg)] transition-colors group last:border-b-0">
                  <span className="font-mono text-[10px] text-[var(--color-accent)] shrink-0">{n}</span>
                  <span className="font-mono text-[10px] text-[var(--color-muted)] group-hover:text-[var(--color-text)] uppercase tracking-wider transition-colors">{label}</span>
                </Link>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* ── MARQUES ─────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-widest">
              Parcourir par
            </span>
            <h2 className="font-display text-2xl uppercase tracking-wider text-[var(--color-text)] mt-1">
              Marque de véhicule
            </h2>
          </div>
          <Link
            to="/brands"
            className="font-mono text-xs text-[var(--color-accent)] hover:underline uppercase tracking-wider"
          >
            Toutes →
          </Link>
        </div>

        {loading ? (
          /* Skeleton */
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-24 bg-[var(--color-surface)] animate-pulse" />
            ))}
          </div>
        ) : brands.length === 0 ? (
          <div className="border border-dashed border-[var(--color-border)] py-16 text-center">
            <p className="text-[var(--color-muted)] font-mono text-sm">Aucune marque disponible.</p>
            <p className="text-[var(--color-border)] text-xs mt-1">Connecte le serveur et ajoute des marques via l'API.</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {brands.map((brand, i) => (
              <BrandCard key={brand._id} brand={brand} index={i} />
            ))}
          </div>
        )}
      </section>

      {/* ── PIÈCES POPULAIRES ──────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 border-t border-[var(--color-border)]">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-widest">
              Dernières références
            </span>
            <h2 className="font-display text-2xl uppercase tracking-wider text-[var(--color-text)] mt-1">
              Pièces ajoutées récemment
            </h2>
          </div>
          <Link
            to="/parts"
            className="font-mono text-xs text-[var(--color-accent)] hover:underline uppercase tracking-wider"
          >
            Tout le catalogue →
          </Link>
        </div>

        {partsLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="aspect-[3/4] bg-[var(--color-surface)] animate-pulse" />
            ))}
          </div>
        ) : featuredParts.length === 0 ? (
          <div className="border border-dashed border-[var(--color-border)] py-16 text-center">
            <p className="text-[var(--color-muted)] font-mono text-sm">Aucune pièce disponible pour le moment.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {featuredParts.map((part) => (
              <FeaturedPartCard key={part._id} part={part} />
            ))}
          </div>
        )}
      </section>

      {/* ── CTA LIVRAISON ───────────────────────────────────────────── */}
      <section className="bg-[var(--color-surface)] border-t border-[var(--color-border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="font-display text-xl uppercase tracking-wider text-[var(--color-text)]">
              Livraison dans toute l'Algérie
            </h3>
            <p className="text-[var(--color-muted)] text-sm mt-1">
              Domicile ou retrait à l'atelier — paiement à la livraison accepté.
            </p>
          </div>
          <Link
            to="/parts"
            className="shrink-0 px-8 py-3 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white font-display text-sm uppercase tracking-widest transition-colors"
          >
            Voir le catalogue
          </Link>
        </div>
      </section>

    </main>
  );
};

export default Home;