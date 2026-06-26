import { Link, useNavigate } from "react-router-dom";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <main className="flex-1 flex items-center justify-center px-4 py-20">
      <div className="text-center flex flex-col items-center gap-6">

        {/* 404 décoratif */}
        <div className="relative">
          <p className="font-display text-[10rem] leading-none font-bold text-[var(--color-surface)] select-none">
            404
          </p>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-16 h-0.5 bg-[var(--color-accent)]" />
          </div>
        </div>

        {/* Message */}
        <div className="flex flex-col items-center gap-2">
          <span className="font-mono text-xs text-[var(--color-accent)] uppercase tracking-widest">
            Erreur 404
          </span>
          <h1 className="font-display text-3xl uppercase tracking-tight text-[var(--color-text)]">
            Page non trouvée
          </h1>
          <p className="text-[var(--color-muted)] text-sm mt-1 max-w-xs leading-relaxed">
            La page que vous cherchez n'existe pas ou a été déplacée.
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-3 flex-wrap justify-center mt-2">
          <Link
            to="/"
            className="px-8 py-3 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white font-display text-sm uppercase tracking-widest transition-colors"
          >
            Retour à l'accueil
          </Link>
          <button
            onClick={() => navigate(-1)}
            className="px-8 py-3 border border-[var(--color-border)] hover:border-[var(--color-accent)] text-[var(--color-muted)] hover:text-[var(--color-text)] font-display text-sm uppercase tracking-widest transition-colors"
          >
            Page précédente
          </button>
        </div>

        {/* Liens utiles */}
        <div className="flex gap-6 mt-2">
          {[
            { to: "/brands", label: "Marques"   },
            { to: "/parts",  label: "Catalogue" },
            { to: "/cart",   label: "Panier"    },
          ].map(({ to, label }) => (
            <Link key={to} to={to}
              className="font-mono text-xs text-[var(--color-muted)] hover:text-[var(--color-accent)] uppercase tracking-wider transition-colors">
              {label}
            </Link>
          ))}
        </div>

      </div>
    </main>
  );
};

export default NotFound;
