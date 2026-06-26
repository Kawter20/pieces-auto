import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register } from "../services/authService";
import { useAuth } from "../context/AuthContext";

const Register = () => {
  const navigate = useNavigate();
  const { saveSession } = useAuth();

  const [form, setForm] = useState({
    firstName: "", lastName: "", email: "", phone: "", password: "", confirm: "",
  });
  const [error,   setError]   = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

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
      const { confirm, ...payload } = form;
      const data = await register(payload);
      saveSession(data);
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputCls = "bg-[var(--color-surface)] border border-[var(--color-border)] focus:border-[var(--color-accent)] outline-none px-4 py-3 text-[var(--color-text)] placeholder-[var(--color-muted)] text-sm transition-colors w-full";
  const labelCls = "font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider";

  return (
    <main className="flex-1 flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">

        <div className="mb-8">
          <span className="font-mono text-xs text-[var(--color-accent)] uppercase tracking-widest">Nouveau client</span>
          <h1 className="font-display text-4xl uppercase tracking-widest text-[var(--color-text)] mt-1">Inscription</h1>
          <div className="w-10 h-0.5 bg-[var(--color-accent)] mt-3" />
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className={labelCls}>Prénom</label>
              <input type="text" name="firstName" value={form.firstName}
                onChange={handleChange} required placeholder="Karim"
                className={inputCls} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className={labelCls}>Nom</label>
              <input type="text" name="lastName" value={form.lastName}
                onChange={handleChange} required placeholder="Benali"
                className={inputCls} />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className={labelCls}>E-mail</label>
            <input type="email" name="email" value={form.email}
              onChange={handleChange} required placeholder="vous@exemple.com"
              className={inputCls} />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className={labelCls}>Téléphone</label>
            <input type="tel" name="phone" value={form.phone}
              onChange={handleChange} required placeholder="0555 000 000"
              className={inputCls} />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className={labelCls}>Mot de passe</label>
            <input type="password" name="password" value={form.password}
              onChange={handleChange} required placeholder="••••••••"
              className={inputCls} />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className={labelCls}>Confirmer</label>
            <input type="password" name="confirm" value={form.confirm}
              onChange={handleChange} required placeholder="••••••••"
              className={inputCls} />
          </div>

          {error && (
            <p className="bg-[var(--color-accent)]/10 border border-[var(--color-accent)]/30 text-[var(--color-accent)] font-mono text-xs px-4 py-3">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading}
            className="mt-1 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] disabled:opacity-50 disabled:cursor-not-allowed text-white font-display uppercase tracking-widest text-sm py-3 transition-colors">
            {loading ? "Création…" : "Créer mon compte"}
          </button>
        </form>

        <p className="mt-6 text-center text-[var(--color-muted)] text-sm">
          Déjà un compte ?{" "}
          <Link to="/login" className="text-[var(--color-accent-2)] hover:underline">Se connecter</Link>
        </p>

      </div>
    </main>
  );
};

export default Register;
