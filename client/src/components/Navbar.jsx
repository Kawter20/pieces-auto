import { useState, useRef, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

// ─── Icône panier avec compteur ───────────────────────────────────────────────
const CartIcon = () => {
  const { token } = useAuth();
  const [count, setCount] = useState(0);

  const refresh = () => {
    if (!token) { setCount(0); return; }
    fetch("/api/cart", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((d) => {
        const total = (d.cart?.items || []).reduce((s, i) => s + (i.quantity || 0), 0);
        setCount(total);
      })
      .catch(() => {});
  };

  useEffect(() => {
    refresh();
    window.addEventListener("cart-updated", refresh);
    return () => window.removeEventListener("cart-updated", refresh);
  }, [token]); // eslint-disable-line

  return (
    <Link to="/cart" className="relative p-2 text-[var(--color-muted)] hover:text-[var(--color-accent)] transition-colors" aria-label="Panier">
      <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
      </svg>
      {count > 0 && (
        <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] flex items-center justify-center bg-[var(--color-accent)] text-white font-mono text-[9px] font-bold rounded-full px-1 leading-none">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
};

// ─── Navbar principale ────────────────────────────────────────────────────────
const Navbar = () => {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [searchOpen,  setSearchOpen]  = useState(false);
  const [q,           setQ]           = useState("");
  const [menuOpen,    setMenuOpen]    = useState(false); // menu mobile
  const [accountOpen, setAccountOpen] = useState(false);
  const inputRef  = useRef(null);
  const accountRef = useRef(null);

  useEffect(() => { if (searchOpen) inputRef.current?.focus(); }, [searchOpen]);

  // Ferme le menu compte au clic extérieur
  useEffect(() => {
    const handler = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) setAccountOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Ferme le menu mobile au changement de route
  useEffect(() => { setMenuOpen(false); }, [navigate]);

  const openSearch  = () => setSearchOpen(true);
  const closeSearch = () => { setSearchOpen(false); setQ(""); };

  const handleSearch = (e) => {
    e.preventDefault();
    if (!q.trim()) return;
    navigate(`/search?q=${encodeURIComponent(q.trim())}`);
    closeSearch();
    setMenuOpen(false);
  };

  const handleLogout = () => {
    setAccountOpen(false);
    setMenuOpen(false);
    logout();
    navigate("/");
  };

  // Liens navigation
  const clientLinks = [
    { to: "/",        label: "Accueil"   },
    { to: "/brands",  label: "Marques"   },
    { to: "/parts",   label: "Catalogue" },
    { to: "/about",   label: "À propos"  },
    { to: "/contact", label: "Contact"   },
  ];

  const adminLinks = [
    { to: "/admin",            label: "Dashboard"  },
    { to: "/admin/brands",     label: "Marques"    },
    { to: "/admin/categories", label: "Catégories" },
    { to: "/admin/parts",      label: "Pièces"     },
    { to: "/admin/orders",     label: "Commandes"  },
    { to: "/admin/users",      label: "Clients"    },
    { to: "/admin/messages",   label: "Messages"   },
  ];

  const links = isAdmin ? adminLinks : clientLinks;

  return (
    <header className="sticky top-0 z-50 bg-[var(--color-bg)] border-b border-[var(--color-border)]">

      {/* ── Barre principale ────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-3">

        {/* Logo */}
        <Link to={isAdmin ? "/admin" : "/"} className="flex items-center gap-2 shrink-0 group">
          <img src="/logo.png" alt="TR Auto" className="w-10 h-10 object-contain shrink-0" />
          <span className="font-display text-base font-semibold tracking-widest uppercase text-[var(--color-text)] group-hover:text-[var(--color-accent)] transition-colors hidden sm:block">
            TR Auto
          </span>
        </Link>

        {/* Nav desktop — client centré, admin à droite */}
        {!searchOpen && (
          <nav className={`hidden lg:flex items-center gap-0.5 flex-1 ${isAdmin ? "justify-end" : "justify-center"}`}>
            {links.map(({ to, label }) => (
              <NavLink key={to} to={to} end={to === "/" || to === "/admin"}
                className={({ isActive }) =>
                  `px-3 py-1.5 font-display text-xs uppercase tracking-wider whitespace-nowrap transition-colors ${
                    isActive ? "text-[var(--color-accent)]" : "text-[var(--color-muted)] hover:text-[var(--color-text)]"
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        )}

        {/* Espace flexible quand recherche ouverte */}
        {searchOpen && <div className="flex-1" />}

        {/* Actions droite */}
        <div className="flex items-center gap-1 ml-auto lg:ml-0">

          {/* Recherche inline */}
          <form onSubmit={handleSearch} className={`flex items-center transition-all duration-300 ${searchOpen ? "w-48 sm:w-64" : "w-9"}`}>
            {!searchOpen ? (
              <button type="button" onClick={openSearch} aria-label="Rechercher"
                className="w-9 h-9 flex items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-accent)] transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 15.803a7.5 7.5 0 0010.607 0z" />
                </svg>
              </button>
            ) : (
              <div className="flex w-full">
                <input ref={inputRef} type="text" value={q}
                  onChange={(e) => setQ(e.target.value)}
                  onKeyDown={(e) => e.key === "Escape" && closeSearch()}
                  onBlur={() => { if (!q.trim()) closeSearch(); }}
                  placeholder="Rechercher…"
                  className="flex-1 min-w-0 bg-[var(--color-surface)] border border-[var(--color-accent)] outline-none px-3 py-1.5 text-[var(--color-text)] placeholder-[var(--color-muted)] text-sm"
                />
                <button type="submit" className="bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] px-2.5 transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 15.803a7.5 7.5 0 0010.607 0z" />
                  </svg>
                </button>
                <button type="button" onClick={closeSearch}
                  className="w-8 flex items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-text)]">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            )}
          </form>

          {/* Thème */}
          <button onClick={toggleTheme} aria-label="Changer le thème"
            className="w-9 h-9 hidden sm:flex items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-accent)] transition-colors">
            {theme === "dark" ? (
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
              </svg>
            )}
          </button>

          {/* Panier (client seulement) */}
          {!isAdmin && <CartIcon />}

          {/* Compte */}
          {isAuthenticated ? (
            <div ref={accountRef} className="relative hidden sm:block">
              <button onClick={() => setAccountOpen((o) => !o)}
                className="flex items-center gap-1.5 px-2 py-1.5 text-[var(--color-muted)] hover:text-[var(--color-accent-2)] transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                </svg>
                <span className="font-display text-xs uppercase tracking-wider text-[var(--color-text)] hidden md:block">{user?.firstName}</span>
                <svg xmlns="http://www.w3.org/2000/svg" className={`w-3 h-3 transition-transform ${accountOpen ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
              </button>
              {accountOpen && (
                <div className="absolute right-0 top-full mt-2 w-44 bg-[var(--color-surface)] border border-[var(--color-border)] shadow-xl z-50 py-1">
                  {!isAdmin && (
                    <Link to="/account" onClick={() => setAccountOpen(false)}
                      className="block px-4 py-2.5 text-xs font-display uppercase tracking-wider text-[var(--color-text)] hover:bg-[var(--color-bg)] hover:text-[var(--color-accent)] transition-colors">
                      Mon compte
                    </Link>
                  )}
                  <Link to={isAdmin ? "/admin/settings" : "/settings"} onClick={() => setAccountOpen(false)}
                    className="block px-4 py-2.5 text-xs font-display uppercase tracking-wider text-[var(--color-text)] hover:bg-[var(--color-bg)] hover:text-[var(--color-accent)] transition-colors">
                    Paramètres
                  </Link>
                  <div className="border-t border-[var(--color-border)] my-1" />
                  <button onClick={handleLogout}
                    className="w-full text-left px-4 py-2.5 text-xs font-display uppercase tracking-wider text-[var(--color-accent)] hover:bg-[var(--color-bg)] transition-colors">
                    Déconnexion
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="hidden sm:block px-4 py-1.5 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white font-display text-xs uppercase tracking-wider transition-colors">
              Connexion
            </Link>
          )}

          {/* Hamburger mobile */}
          <button onClick={() => setMenuOpen((o) => !o)}
            className="lg:hidden w-9 h-9 flex items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-text)] transition-colors"
            aria-label="Menu">
            {menuOpen ? (
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* ── Menu mobile ─────────────────────────────────────────────── */}
      {menuOpen && (
        <div className="lg:hidden border-t border-[var(--color-border)] bg-[var(--color-surface)]">
          <nav className="flex flex-col py-2">
            {links.map(({ to, label }) => (
              <NavLink key={to} to={to} end={to === "/" || to === "/admin"}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `px-6 py-3 font-display text-sm uppercase tracking-wider transition-colors ${
                    isActive ? "text-[var(--color-accent)] bg-[var(--color-accent)]/5" : "text-[var(--color-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-bg)]"
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          {/* Bas du menu mobile */}
          <div className="border-t border-[var(--color-border)] px-6 py-4 flex items-center justify-between">
            {isAuthenticated ? (
              <div className="flex flex-col gap-2 w-full">
                <p className="font-mono text-xs text-[var(--color-muted)]">{user?.firstName} {user?.lastName}</p>
                <div className="flex gap-3">
                  <Link to={isAdmin ? "/admin/settings" : "/settings"} onClick={() => setMenuOpen(false)}
                    className="font-display text-xs uppercase tracking-wider text-[var(--color-text)] hover:text-[var(--color-accent)]">
                    Paramètres
                  </Link>
                  <button onClick={handleLogout}
                    className="font-display text-xs uppercase tracking-wider text-[var(--color-accent)]">
                    Déconnexion
                  </button>
                </div>
              </div>
            ) : (
              <Link to="/login" onClick={() => setMenuOpen(false)}
                className="w-full text-center px-4 py-2.5 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white font-display text-sm uppercase tracking-wider transition-colors">
                Connexion
              </Link>
            )}
            <button onClick={() => { toggleTheme(); }} className="ml-4 shrink-0 text-[var(--color-muted)] hover:text-[var(--color-accent)]">
              {theme === "dark" ? "☀️" : "🌙"}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
