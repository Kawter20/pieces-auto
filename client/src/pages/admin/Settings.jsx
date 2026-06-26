import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { useApi } from "../../hooks/useApi";

const AdminSettings = () => {
  const { user, saveSession, token } = useAuth();
  const { patch } = useApi();

  // ── Infos personnelles ───────────────────────────────────────────────────
  const [profile, setProfile] = useState({ firstName: "", lastName: "", phone: "" });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg,    setProfileMsg]    = useState("");
  const [profileError,  setProfileError]  = useState("");

  // ── Mot de passe ──────────────────────────────────────────────────────────
  const [pwd, setPwd] = useState({ current: "", next: "", confirm: "" });
  const [pwdSaving, setPwdSaving] = useState(false);
  const [pwdMsg,    setPwdMsg]    = useState("");
  const [pwdError,  setPwdError]  = useState("");

  // ── Préférences (local, à connecter à un futur endpoint si besoin) ───────
  const [prefs, setPrefs] = useState({
    notifyNewOrder:   true,
    notifyNewMessage: true,
    notifyLowStock:   true,
  });
  const [prefsMsg, setPrefsMsg] = useState("");

  useEffect(() => {
    if (!user) return;
    setProfile({
      firstName: user.firstName || "",
      lastName:  user.lastName  || "",
      phone:     user.phone     || "",
    });
  }, [user]);

  const handleProfileChange = (e) =>
    setProfile((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileError(""); setProfileMsg(""); setProfileSaving(true);
    try {
      const res = await patch("/api/auth/me", profile);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      saveSession({ token, user: data.user });
      setProfileMsg("Informations mises à jour ✓");
    } catch (err) {
      setProfileError(err.message || "Erreur lors de la mise à jour.");
    } finally {
      setProfileSaving(false);
      setTimeout(() => setProfileMsg(""), 3000);
    }
  };

  const handlePwdChange = (e) =>
    setPwd((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handlePwdSubmit = async (e) => {
    e.preventDefault();
    setPwdError(""); setPwdMsg("");

    if (pwd.next !== pwd.confirm) {
      setPwdError("Les nouveaux mots de passe ne correspondent pas.");
      return;
    }
    if (pwd.next.length < 6) {
      setPwdError("Le nouveau mot de passe doit contenir au moins 6 caractères.");
      return;
    }

    setPwdSaving(true);
    try {
      const res = await patch("/api/auth/password", {
        currentPassword: pwd.current,
        newPassword:     pwd.next,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setPwdMsg("Mot de passe changé ✓");
      setPwd({ current: "", next: "", confirm: "" });
    } catch (err) {
      setPwdError(err.message || "Erreur lors du changement de mot de passe.");
    } finally {
      setPwdSaving(false);
      setTimeout(() => setPwdMsg(""), 3000);
    }
  };

  const handlePrefsSave = (e) => {
    e.preventDefault();
    // Pas d'endpoint dédié pour l'instant — stocké localement.
    // À connecter à PATCH /api/admin/preferences si un besoin futur l'exige.
    setPrefsMsg("Préférences enregistrées ✓");
    setTimeout(() => setPrefsMsg(""), 3000);
  };

  const inputCls = "bg-[var(--color-bg)] border border-[var(--color-border)] focus:border-[var(--color-accent)] outline-none px-4 py-2.5 text-[var(--color-text)] placeholder-[var(--color-muted)] text-sm transition-colors w-full";
  const labelCls = "font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider";

  return (
    <main className="flex-1 max-w-2xl mx-auto px-4 sm:px-6 py-10 flex flex-col gap-8">

      <div>
        <span className="font-mono text-xs text-[var(--color-accent)] uppercase tracking-widest">Admin</span>
        <h1 className="font-display text-3xl uppercase tracking-tight text-[var(--color-text)] mt-1">
          Paramètres
        </h1>
      </div>

      {/* ── Informations personnelles ─────────────────────────────── */}
      <form onSubmit={handleProfileSubmit} className="bg-[var(--color-surface)] border border-[var(--color-border)] p-6 flex flex-col gap-5">
        <h2 className="font-display text-sm uppercase tracking-widest text-[var(--color-text)]">
          Compte administrateur
        </h2>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className={labelCls}>Prénom</label>
            <input type="text" name="firstName" value={profile.firstName} onChange={handleProfileChange} className={inputCls} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className={labelCls}>Nom</label>
            <input type="text" name="lastName" value={profile.lastName} onChange={handleProfileChange} className={inputCls} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className={labelCls}>Téléphone</label>
            <input type="tel" name="phone" value={profile.phone} onChange={handleProfileChange} className={inputCls} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className={labelCls}>E-mail</label>
            <input type="email" value={user?.email || ""} disabled
              className="bg-[var(--color-bg)] border border-[var(--color-border)] px-4 py-2.5 text-[var(--color-muted)] text-sm w-full cursor-not-allowed" />
          </div>
        </div>

        {profileMsg   && <p className="bg-emerald-400/10 border border-emerald-400/30 text-emerald-400 font-mono text-xs px-4 py-2">{profileMsg}</p>}
        {profileError && <p className="bg-[var(--color-accent)]/10 border border-[var(--color-accent)]/30 text-[var(--color-accent)] font-mono text-xs px-4 py-2">{profileError}</p>}

        <button type="submit" disabled={profileSaving}
          className="self-start bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] disabled:opacity-50 text-white font-display uppercase tracking-widest text-sm px-6 py-2.5 transition-colors">
          {profileSaving ? "Enregistrement…" : "Enregistrer"}
        </button>
      </form>

      {/* ── Mot de passe ───────────────────────────────────────────── */}
      <form onSubmit={handlePwdSubmit} className="bg-[var(--color-surface)] border border-[var(--color-border)] p-6 flex flex-col gap-5">
        <h2 className="font-display text-sm uppercase tracking-widest text-[var(--color-text)]">
          Changer le mot de passe
        </h2>

        <div className="flex flex-col gap-1.5">
          <label className={labelCls}>Mot de passe actuel</label>
          <input type="password" name="current" required value={pwd.current} onChange={handlePwdChange} className={inputCls} />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className={labelCls}>Nouveau mot de passe</label>
            <input type="password" name="next" required value={pwd.next} onChange={handlePwdChange} className={inputCls} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className={labelCls}>Confirmer</label>
            <input type="password" name="confirm" required value={pwd.confirm} onChange={handlePwdChange} className={inputCls} />
          </div>
        </div>

        {pwdMsg   && <p className="bg-emerald-400/10 border border-emerald-400/30 text-emerald-400 font-mono text-xs px-4 py-2">{pwdMsg}</p>}
        {pwdError && <p className="bg-[var(--color-accent)]/10 border border-[var(--color-accent)]/30 text-[var(--color-accent)] font-mono text-xs px-4 py-2">{pwdError}</p>}

        <button type="submit" disabled={pwdSaving}
          className="self-start bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] disabled:opacity-50 text-white font-display uppercase tracking-widest text-sm px-6 py-2.5 transition-colors">
          {pwdSaving ? "Changement…" : "Changer le mot de passe"}
        </button>
      </form>

      {/* ── Préférences (placeholder pour besoins futurs) ───────────── */}
      <form onSubmit={handlePrefsSave} className="bg-[var(--color-surface)] border border-[var(--color-border)] p-6 flex flex-col gap-5">
        <div>
          <h2 className="font-display text-sm uppercase tracking-widest text-[var(--color-text)]">
            Préférences
          </h2>
          <p className="font-mono text-[10px] text-[var(--color-muted)] mt-1">
            Non connecté à un endpoint pour l'instant — à définir selon les besoins futurs.
          </p>
        </div>

        {[
          { key: "notifyNewOrder",   label: "Alertes nouvelle commande", desc: "Être notifié dès qu'une commande est passée." },
          { key: "notifyNewMessage", label: "Alertes nouveau message",   desc: "Être notifié dès qu'un client envoie un message." },
          { key: "notifyLowStock",   label: "Alertes stock faible",      desc: "Être notifié quand une pièce passe sous 3 unités en stock." },
        ].map(({ key, label, desc }) => (
          <label key={key} className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={prefs[key]}
              onChange={() => setPrefs((p) => ({ ...p, [key]: !p[key] }))}
              className="mt-1 accent-[var(--color-accent)]"
            />
            <div>
              <p className="text-[var(--color-text)] text-sm">{label}</p>
              <p className="text-[var(--color-muted)] text-xs mt-0.5">{desc}</p>
            </div>
          </label>
        ))}

        {prefsMsg && <p className="bg-emerald-400/10 border border-emerald-400/30 text-emerald-400 font-mono text-xs px-4 py-2">{prefsMsg}</p>}

        <button type="submit"
          className="self-start bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white font-display uppercase tracking-widest text-sm px-6 py-2.5 transition-colors">
          Enregistrer
        </button>
      </form>

    </main>
  );
};

export default AdminSettings;
