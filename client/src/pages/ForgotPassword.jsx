import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";

const ForgotPassword = () => {
  const [email,   setEmail]   = useState("");
  const [loading, setLoading] = useState(false);
  const [result,  setResult]  = useState(null); // { token, expiresAt }
  const [error,   setError]   = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setResult(null); setLoading(true);
    try {
      const data = await api.post("/auth/forgot-password", { email: email.trim() });
      setResult(data);
    } catch (err) {
      setError(err.message || "Erreur serveur.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex-1 flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">

        {/* En-tête */}
        <div className="mb-8">
          <span className="font-mono text-xs text-[var(--color-accent)] uppercase tracking-widest">
            Accès au compte
          </span>
          <h1 className="font-display text-4xl uppercase tracking-widest text-[var(--color-text)] mt-1">
            Mot de passe oublié
          </h1>
          <div className="w-10 h-0.5 bg-[var(--color-accent)] mt-3" />
          <p className="text-[var(--color-muted)] text-sm mt-4 leading-relaxed">
            Entrez votre adresse e-mail. Un token de réinitialisation sera généré
            (affiché ici en mode test).
          </p>
        </div>

        {/* Formulaire */}
        {!result ? (
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider">
                Adresse e-mail
              </label>
              <input
                type="email" required value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vous@exemple.com"
                className="bg-[var(--color-surface)] border border-[var(--color-border)] focus:border-[var(--color-accent)] outline-none px-4 py-3 text-[var(--color-text)] placeholder-[var(--color-muted)] text-sm transition-colors"
              />
            </div>

            {error && (
              <p className="bg-[var(--color-accent)]/10 border border-[var(--color-accent)]/30 text-[var(--color-accent)] font-mono text-xs px-4 py-3">
                {error}
              </p>
            )}

            <button type="submit" disabled={loading}
              className="bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] disabled:opacity-50 text-white font-display uppercase tracking-widest text-sm py-3 transition-colors">
              {loading ? "Génération…" : "Générer le token"}
            </button>
          </form>
        ) : (
          /* ── Résultat (mode test) ─────────────────────────────── */
          <div className="flex flex-col gap-4">
            <div className="bg-emerald-400/10 border border-emerald-400/30 px-5 py-4">
              <p className="text-emerald-400 font-mono text-xs uppercase tracking-wider mb-1">
                Token généré ✓
              </p>
              <p className="text-[var(--color-muted)] text-xs">{result.message}</p>
            </div>

            {result.resetToken && (
              <div className="bg-[var(--color-surface)] border border-[var(--color-border)] px-5 py-4 flex flex-col gap-3">
                <p className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider">
                  Token de réinitialisation
                </p>
                <p className="font-mono text-xs text-[var(--color-accent)] break-all leading-relaxed">
                  {result.resetToken}
                </p>
                <p className="font-mono text-[10px] text-[var(--color-border)]">
                  Expire le : {new Date(result.expiresAt).toLocaleString("fr-DZ")}
                </p>

                {/* Bouton copier */}
                <button
                  onClick={() => navigator.clipboard.writeText(result.resetToken)}
                  className="self-start font-mono text-xs text-[var(--color-accent-2)] hover:underline uppercase tracking-wider"
                >
                  Copier le token
                </button>
              </div>
            )}

            <Link
              to={`/reset-password/${result.resetToken}`}
              className="w-full block text-center bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white font-display uppercase tracking-widest text-sm py-3 transition-colors"
            >
              Réinitialiser le mot de passe →
            </Link>

            <button onClick={() => { setResult(null); setEmail(""); }}
              className="font-mono text-xs text-[var(--color-muted)] hover:text-[var(--color-text)] uppercase tracking-wider transition-colors text-center">
              Recommencer
            </button>
          </div>
        )}

        <p className="mt-8 text-center text-[var(--color-muted)] text-sm">
          <Link to="/login" className="text-[var(--color-accent-2)] hover:underline">
            ← Retour à la connexion
          </Link>
        </p>

      </div>
    </main>
  );
};

export default ForgotPassword;
