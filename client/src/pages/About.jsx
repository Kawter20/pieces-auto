import { Link } from "react-router-dom";

const VALUES = [
  {
    title: "Qualité garantie",
    desc:  "Chaque pièce est vérifiée avant expédition. Origine et compatibilité contrôlées.",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    title: "Rapidité de livraison",
    desc:  "Traitement rapide des commandes, livraison dans toute l'Algérie ou retrait à l'atelier.",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
      </svg>
    ),
  },
  {
    title: "Prix transparents",
    desc:  "Pas de frais cachés. Le prix affiché est le prix payé, livraison comprise dans le récapitulatif.",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182.553-.44 1.278-.659 2.003-.659.725 0 1.45.22 2.003.659l.621.483M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    title: "Support réactif",
    desc:  "Une équipe disponible via la messagerie de votre compte pour répondre à vos questions.",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
      </svg>
    ),
  },
];

const STATS = [
  { value: "500+", label: "Références en stock" },
  { value: "48",   label: "Wilayas livrées" },
  { value: "24h",  label: "Délai moyen de traitement" },
  { value: "4",    label: "Marques partenaires" },
];

const About = () => (
  <main className="flex-1">

    {/* ── Hero ───────────────────────────────────────────────────── */}
    <section className="relative bg-[var(--color-bg)] border-b border-[var(--color-border)] overflow-hidden">
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(var(--color-text) 1px, transparent 1px), linear-gradient(90deg, var(--color-text) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />
      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 py-20 text-center">
        <div className="flex items-center justify-center gap-3 mb-6">
          <div className="w-6 h-px bg-[var(--color-accent)]" />
          <span className="font-mono text-xs text-[var(--color-accent)] uppercase tracking-widest">
            Qui sommes-nous
          </span>
          <div className="w-6 h-px bg-[var(--color-accent)]" />
        </div>
        <h1 className="font-display text-4xl md:text-6xl uppercase tracking-tight text-[var(--color-text)] leading-tight">
          À propos de <span className="text-[var(--color-accent)]">TR Auto</span>
        </h1>
        <p className="mt-6 text-[var(--color-muted)] text-base max-w-2xl mx-auto leading-relaxed">
          Une plateforme algérienne dédiée à la vente de pièces et accessoires automobiles,
          pensée pour les particuliers comme pour les professionnels de l'atelier.
        </p>
      </div>
    </section>

    {/* ── Mission ────────────────────────────────────────────────── */}
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-16">
      <div className="grid md:grid-cols-2 gap-10 items-start">
        <div>
          <span className="font-mono text-xs text-[var(--color-accent)] uppercase tracking-widest">Notre mission</span>
          <h2 className="font-display text-2xl uppercase tracking-wider text-[var(--color-text)] mt-2 mb-4">
            Simplifier l'accès aux pièces automobiles
          </h2>
          <p className="text-[var(--color-muted)] text-sm leading-relaxed">
            Trouver la bonne pièce pour son véhicule peut être un vrai casse-tête : références
            introuvables, compatibilité incertaine, délais flous. Notre objectif est de rendre
            cette expérience simple, rapide et fiable — du choix de la marque jusqu'à la
            livraison à domicile ou le retrait en atelier.
          </p>
        </div>
        <div>
          <span className="font-mono text-xs text-[var(--color-accent-2)] uppercase tracking-widest">Notre vision</span>
          <h2 className="font-display text-2xl uppercase tracking-wider text-[var(--color-text)] mt-2 mb-4">
            Devenir la référence locale
          </h2>
          <p className="text-[var(--color-muted)] text-sm leading-relaxed">
            Nous travaillons à élargir continuellement notre catalogue de marques et de modèles,
            tout en maintenant une exigence stricte sur la qualité des pièces proposées et la
            satisfaction de nos clients, qu'ils soient particuliers ou professionnels.
          </p>
        </div>
      </div>
    </section>

    {/* ── Stats ──────────────────────────────────────────────────── */}
    <section className="border-t border-b border-[var(--color-border)] bg-[var(--color-surface)]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
        {STATS.map(({ value, label }) => (
          <div key={label} className="text-center">
            <p className="font-display text-3xl md:text-4xl text-[var(--color-accent)]">{value}</p>
            <p className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider mt-2">{label}</p>
          </div>
        ))}
      </div>
    </section>

    {/* ── Valeurs ────────────────────────────────────────────────── */}
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-16">
      <div className="text-center mb-10">
        <span className="font-mono text-xs text-[var(--color-accent)] uppercase tracking-widest">Nos valeurs</span>
        <h2 className="font-display text-3xl uppercase tracking-tight text-[var(--color-text)] mt-2">
          Ce qui nous guide
        </h2>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {VALUES.map(({ title, desc, icon }) => (
          <div key={title}
            className="bg-[var(--color-surface)] border border-[var(--color-border)] hover:border-[var(--color-accent)] p-6 flex gap-4 transition-colors">
            <div className="text-[var(--color-accent)] shrink-0">{icon}</div>
            <div>
              <h3 className="font-display text-sm uppercase tracking-wider text-[var(--color-text)]">
                {title}
              </h3>
              <p className="text-[var(--color-muted)] text-sm mt-1.5 leading-relaxed">{desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>

    {/* ── CTA ────────────────────────────────────────────────────── */}
    <section className="bg-[var(--color-surface)] border-t border-[var(--color-border)]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="text-center sm:text-left">
          <h3 className="font-display text-xl uppercase tracking-wider text-[var(--color-text)]">
            Une question ? Un besoin spécifique ?
          </h3>
          <p className="text-[var(--color-muted)] text-sm mt-1">
            Notre équipe est disponible via votre espace client.
          </p>
        </div>
        <div className="flex gap-3 shrink-0">
          <Link to="/parts"
            className="px-6 py-3 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white font-display text-sm uppercase tracking-widest transition-colors">
            Voir le catalogue
          </Link>
          <Link to="/account"
            className="px-6 py-3 border border-[var(--color-border)] hover:border-[var(--color-accent)] text-[var(--color-muted)] hover:text-[var(--color-text)] font-display text-sm uppercase tracking-widest transition-colors">
            Nous contacter
          </Link>
        </div>
      </div>
    </section>

  </main>
);

export default About;
