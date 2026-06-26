import { useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { api } from "../services/api";

const ResetPassword = () => {
  const { token }  = useParams();
  const navigate   = useNavigate();

  const [form,    setForm]    = useState({ password: "", confirm: "" });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirm) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }
    if (form.password.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }

    setLoading(true);
    try {
      await api.post("/auth/reset-password", {
        token,
        password: form.password,
      });
      setSuccess(true);
      setTimeout(() => navigate("/login"), 3000);
    } catch (err) {
      setError(err.message || "Token invalide ou expiré.");
    } finally {
      setLoading(false);
    }
  };

  // ── Succès ────────────────────────────────────────────────────────────────
  if (success) return (
    <main className="flex-1 flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md text-center flex flex-col items-center gap-6">
        <div className="w-16 h-16 bg-emerald-400/10 border border-emerald-400/30 flex items-center justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
          </svg>
        </div>
        <div>
          <h2 className="font-display text-3xl uppercase tracking-widest text-[var(--color-text)]">
            Mot de passe mis à jour
          </h2>
          <p className="text-[var(--color-muted)] text-sm mt-3">
            Votre mot de passe a été réinitialisé avec succès.
            Vous allez être redirigé vers la connexion…
          </p>
        </div>
        <Link to="/login"
          className="px-8 py-3 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white font-display uppercase tracking-widest text-sm transition-colors">
          Se connecter maintenant
        </Link>
      </div>
    </main>
  );

  // ── Formulaire ────────────────────────────────────────────────────────────
  return (
    <main className="flex-1 flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">

        {/* En-tête */}
        <div className="mb-8">
          <span className="font-mono text-xs text-[var(--color-accent)] uppercase tracking-widest">
            Sécurité du compte
          </span>
          <h1 className="font-display text-4xl uppercase tracking-widest text-[var(--color-text)] mt-1">
            Nouveau mot de passe
          </h1>
          <div className="w-10 h-0.5 bg-[var(--color-accent)] mt-3" />

          {/* Affichage du token (mode test) */}
          <div className="mt-5 bg-[var(--color-surface)] border border-[var(--color-border)] px-4 py-3">
            <p className="font-mono text-[10px] text-[var(--color-muted)] uppercase tracking-wider mb-1">
              Token utilisé
            </p>
            <p className="font-mono text-xs text-[var(--color-accent)] break-all">{token}</p>
          </div>
        </div>

        {/* Formulaire */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider">
              Nouveau mot de passe
            </label>
            <input
              type="password" required
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              placeholder="••••••••"
              className="bg-[var(--color-surface)] border border-[var(--color-border)] focus:border-[var(--color-accent)] outline-none px-4 py-3 text-[var(--color-text)] placeholder-[var(--color-muted)] text-sm transition-colors"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider">
              Confirmer le mot de passe
            </label>
            <input
              type="password" required
              value={form.confirm}
              onChange={(e) => setForm((f) => ({ ...f, confirm: e.target.value }))}
              placeholder="••••••••"
              className="bg-[var(--color-surface)] border border-[var(--color-border)] focus:border-[var(--color-accent)] outline-none px-4 py-3 text-[var(--color-text)] placeholder-[var(--color-muted)] text-sm transition-colors"
            />
          </div>

          {/* Indicateur de force */}
          {form.password && (
            <div className="flex gap-1">
              {[1, 2, 3, 4].map((level) => {
                const strength =
                  form.password.length >= 12 ? 4 :
                  form.password.length >= 8  ? 3 :
                  form.password.length >= 6  ? 2 : 1;
                return (
                  <div key={level}
                    className={`h-1 flex-1 transition-colors ${
                      level <= strength
                        ? strength === 1 ? "bg-[var(--color-accent)]"
                        : strength === 2 ? "bg-yellow-400"
                        : strength === 3 ? "bg-[var(--color-accent-2)]"
                        : "bg-emerald-400"
                        : "bg-[var(--color-border)]"
                    }`}
                  />
                );
              })}
            </div>
          )}

          {error && (
            <p className="bg-[var(--color-accent)]/10 border border-[var(--color-accent)]/30 text-[var(--color-accent)] font-mono text-xs px-4 py-3">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading}
            className="mt-1 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] disabled:opacity-50 disabled:cursor-not-allowed text-white font-display uppercase tracking-widest text-sm py-3 transition-colors">
            {loading ? "Mise à jour…" : "Réinitialiser le mot de passe"}
          </button>
        </form>

        <p className="mt-6 text-center">
          <Link to="/forgot-password" className="font-mono text-xs text-[var(--color-muted)] hover:text-[var(--color-text)] uppercase tracking-wider transition-colors">
            ← Demander un nouveau token
          </Link>
        </p>

      </div>
    </main>
  );
};

export default ResetPassword;
