import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../services/authService";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const navigate = useNavigate();
  const { saveSession } = useAuth();

  const [form,    setForm]    = useState({ email: "", password: "" });
  const [error,   setError]   = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const data = await login(form);
      saveSession(data);
      // Rediriger vers /admin si admin, sinon vers /
      navigate(data.user?.role === "admin" ? "/admin" : "/");
    } catch (err) {
      setError(err.message);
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
            Espace client
          </span>
          <h1 className="font-display text-4xl uppercase tracking-widest text-[var(--color-text)] mt-1">
            Connexion
          </h1>
          <div className="w-10 h-0.5 bg-[var(--color-accent)] mt-3" />
        </div>

        {/* Formulaire */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider">
              Adresse e-mail
            </label>
            <input
              type="email" name="email" value={form.email}
              onChange={handleChange} required
              placeholder="vous@exemple.com"
              className="bg-[var(--color-surface)] border border-[var(--color-border)] focus:border-[var(--color-accent)] outline-none px-4 py-3 text-[var(--color-text)] placeholder-[var(--color-muted)] text-sm transition-colors"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            {/* Label + lien mot de passe oublié sur la même ligne */}
            <div className="flex items-center justify-between">
              <label className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider">
                Mot de passe
              </label>
              <Link
                to="/forgot-password"
                className="font-mono text-xs text-[var(--color-accent-2)] hover:underline uppercase tracking-wider"
              >
                Mot de passe oublié ?
              </Link>
            </div>
            <input
              type="password" name="password" value={form.password}
              onChange={handleChange} required
              placeholder="••••••••"
              className="bg-[var(--color-surface)] border border-[var(--color-border)] focus:border-[var(--color-accent)] outline-none px-4 py-3 text-[var(--color-text)] placeholder-[var(--color-muted)] text-sm transition-colors"
            />
          </div>

          {error && (
            <p className="bg-[var(--color-accent)]/10 border border-[var(--color-accent)]/30 text-[var(--color-accent)] font-mono text-xs px-4 py-3">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading}
            className="mt-1 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] disabled:opacity-50 disabled:cursor-not-allowed text-white font-display uppercase tracking-widest text-sm py-3 transition-colors">
            {loading ? "Connexion…" : "Se connecter"}
          </button>
        </form>

        <p className="mt-6 text-center text-[var(--color-muted)] text-sm">
          Pas encore de compte ?{" "}
          <Link to="/register" className="text-[var(--color-accent-2)] hover:underline">
            Créer un compte
          </Link>
        </p>

      </div>
    </main>
  );
};

export default Login;
