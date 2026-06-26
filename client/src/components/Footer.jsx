import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Footer = () => {
  const { isAdmin } = useAuth();

  // Pas de footer marketing dans le back-office admin
  if (isAdmin) {
    return (
      <footer className="bg-[var(--color-surface)] border-t border-[var(--color-border)] mt-auto">
        <div className="px-4 sm:px-6 py-3 flex items-center justify-between">
          <p className="text-[var(--color-muted)] text-xs font-mono">
            TR Auto — Espace Administration
          </p>
          <p className="text-[var(--color-border)] text-xs font-mono">v1.0.0</p>
        </div>
      </footer>
    );
  }

  return (
    <footer className="bg-[var(--color-surface)] border-t border-[var(--color-border)] mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 sm:grid-cols-3 gap-8">

        {/* ── Marque ───────────────────────────────────────────────── */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="TR Auto logo" className="w-10 h-10 object-contain" />
            <span className="font-display text-base uppercase tracking-widest text-[var(--color-text)]">
              TR Auto
            </span>
          </div>
          <p className="text-[var(--color-muted)] text-sm leading-relaxed">
            Pièces et accessoires pour véhicules, livrés partout en Algérie.
          </p>
        </div>

        {/* ── Navigation ───────────────────────────────────────────── */}
        <div className="flex flex-col gap-2">
          <p className="font-display text-xs uppercase tracking-widest text-[var(--color-accent)] mb-1">
            Navigation
          </p>
          {[
            { to: "/",        label: "Accueil"    },
            { to: "/about",   label: "À propos"   },
            { to: "/contact", label: "Contact"    },
            { to: "/brands",  label: "Marques"    },
            { to: "/parts",   label: "Catalogue"  },
            { to: "/cart",    label: "Panier"     },
            { to: "/account", label: "Mon compte" },
          ].map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className="text-[var(--color-muted)] hover:text-[var(--color-text)] text-sm transition-colors w-fit"
            >
              {label}
            </Link>
          ))}
        </div>

        {/* ── Contact ──────────────────────────────────────────────── */}
        <div className="flex flex-col gap-2">
          <p className="font-display text-xs uppercase tracking-widest text-[var(--color-accent)] mb-1">
            Contact
          </p>
          <p className="text-[var(--color-muted)] text-sm">Oran, Milinium</p>
          <a
            href="mailto:Amine2014amine31@gmail.com"
            className="text-[var(--color-accent-2)] hover:underline text-sm w-fit"
          >
            Amine2014amine31@gmail.com
          </a>
          <a
            href="tel:+213555000000"
            className="font-mono text-sm text-[var(--color-muted)] hover:text-[var(--color-text)] transition-colors w-fit"
          >
            +213 791269556
          </a>

          {/* Réseaux sociaux */}
          <div className="flex items-center gap-3 mt-3">
            {/* Instagram */}
            <a
  href="https://www.instagram.com/tr_auto__reparation_phares/"
  target="_blank"
  rel="noopener noreferrer"
  aria-label="Instagram"
  className="w-8 h-8 flex items-center justify-center border border-[var(--color-border)] text-[var(--color-muted)] hover:text-[var(--color-accent)] hover:border-[var(--color-accent)] transition-colors"
>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="w-4 h-4"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
  >
    <rect x="2" y="2" width="20" height="20" rx="5" />
    <path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z" />
    <path d="M17.5 6.5h.01" strokeLinecap="round" />
  </svg>
</a>

            {/* Facebook */}
            <a
  href="https://www.facebook.com/share/1JDEhpUPXb/?mibextid=wwXIfr"
  target="_blank"
  rel="noopener noreferrer"
  aria-label="Facebook"
  className="w-8 h-8 flex items-center justify-center border border-[var(--color-border)] text-[var(--color-muted)] hover:text-[var(--color-accent)] hover:border-[var(--color-accent)] transition-colors"
>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="w-4 h-4"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
  >
    <path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z" />
  </svg>
</a>

            {/* TikTok */}
            <a
  href="https://www.tiktok.com/@trautopharereparation31"
  target="_blank"
  rel="noopener noreferrer"
  aria-label="TikTok"
  className="w-8 h-8 flex items-center justify-center border border-[var(--color-border)] text-[var(--color-muted)] hover:text-[var(--color-accent)] hover:border-[var(--color-accent)] transition-colors"
>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="w-4 h-4"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
  >
    <path
      d="M9 12a4 4 0 104 4V4a5 5 0 005 5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
</a>
          </div>
        </div>

      </div>

      {/* ── Bas de page ──────────────────────────────────────────── */}
      <div className="border-t border-[var(--color-border)] px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
        <p className="text-[var(--color-muted)] text-xs font-mono">
          © {new Date().getFullYear()} TR Auto — Tous droits réservés
        </p>
        <p className="text-[var(--color-border)] text-xs font-mono">v1.0.0</p>
      </div>
    </footer>
  );
};

export default Footer;
