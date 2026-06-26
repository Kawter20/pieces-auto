import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useApi } from "../hooks/useApi";

const Contact = () => {
  const { isAuthenticated, user } = useAuth();
  const { get, post } = useApi();
  const navigate = useNavigate();

  const [messages,   setMessages]   = useState([]);
  const [msgContent, setMsgContent] = useState("");
  const [msgSending, setMsgSending] = useState(false);
  const [error,      setError]      = useState("");
  const [loading,    setLoading]    = useState(true);
  const messagesEndRef = useRef(null);

  // ── Charger la conversation au montage ──────────────────────────
  const loadMessages = () => {
    if (!isAuthenticated) return;
    get("/api/messages")
      .then((d) => setMessages(d.messages || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadMessages();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated]); // eslint-disable-line

  // ── Scroll automatique vers le bas ──────────────────────────────
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  // ── Envoi d'un message ──────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!isAuthenticated) {
      navigate("/login", { state: { redirectTo: "/contact" } });
      return;
    }

    if (!msgContent.trim()) return;

    setMsgSending(true);
    try {
      const res  = await post("/api/messages", { content: msgContent.trim() });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setMsgContent("");
      loadMessages(); // recharge la conversation après envoi
    } catch (err) {
      setError(err.message || "Une erreur est survenue.");
    } finally {
      setMsgSending(false);
    }
  };

  const inputCls = "bg-[var(--color-surface)] border border-[var(--color-border)] focus:border-[var(--color-accent)] outline-none px-4 py-3 text-[var(--color-text)] placeholder-[var(--color-muted)] text-sm transition-colors";

  return (
    <main className="flex-1">

      {/* ── En-tête ────────────────────────────────────────────────── */}
      <section className="border-b border-[var(--color-border)] bg-[var(--color-bg)]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-6 h-px bg-[var(--color-accent)]" />
            <span className="font-mono text-xs text-[var(--color-accent)] uppercase tracking-widest">
              Nous contacter
            </span>
          </div>
          <h1 className="font-display text-4xl md:text-5xl uppercase tracking-tight text-[var(--color-text)]">
            Contact
          </h1>
          <p className="text-[var(--color-muted)] mt-3 text-sm max-w-lg">
            Une question sur une pièce, une commande, ou autre chose ? Écrivez-nous.
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 grid md:grid-cols-3 gap-10">

        {/* ── Messagerie ─────────────────────────────────────────────── */}
        <div className="md:col-span-2 flex flex-col gap-4">

          {/* Non connecté */}
          {!isAuthenticated ? (
            <div className="bg-[var(--color-surface)] border border-[var(--color-border)] px-6 py-10 flex flex-col items-center text-center gap-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-[var(--color-muted)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.4}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
              </svg>
              <div>
                <p className="font-display text-base uppercase tracking-wider text-[var(--color-text)]">
                  Connexion requise
                </p>
                <p className="text-[var(--color-muted)] text-sm mt-1">
                  Connectez-vous pour envoyer un message et suivre la conversation.
                </p>
              </div>
              <Link
                to="/login"
                state={{ redirectTo: "/contact" }}
                className="px-6 py-2.5 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white font-display text-xs uppercase tracking-widest transition-colors"
              >
                Se connecter
              </Link>
            </div>

          ) : (
            <>
              {/* ── Fil de conversation ── */}
              <div className="bg-[var(--color-surface)] border border-[var(--color-border)] flex flex-col gap-3 min-h-[300px] max-h-[450px] overflow-y-auto p-4">
                {loading ? (
                  <div className="flex-1 flex items-center justify-center py-10">
                    <div className="w-6 h-6 border-2 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex-1 flex items-center justify-center py-10">
                    <p className="text-[var(--color-muted)] font-mono text-sm text-center">
                      Aucun message. Écrivez-nous ci-dessous.
                    </p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isMe = msg.sender?.role !== "admin";
                    return (
                      <div
                        key={msg._id}
                        className={`flex flex-col gap-1 ${isMe ? "items-end" : "items-start"}`}
                      >
                        <div className={`max-w-[80%] px-4 py-2.5 text-sm leading-relaxed ${
                          isMe
                            ? "bg-[var(--color-accent)] text-white"
                            : "bg-[var(--color-bg)] border border-[var(--color-border)] text-[var(--color-text)]"
                        }`}>
                          {msg.content}
                        </div>
                        <span className="font-mono text-[10px] text-[var(--color-muted)]">
                          {isMe ? "Vous" : "Admin"} ·{" "}
                          {new Date(msg.createdAt).toLocaleString("fr-DZ", {
                            day: "2-digit", month: "short",
                            hour: "2-digit", minute: "2-digit",
                          })}
                        </span>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* ── Formulaire envoi ── */}
              <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <textarea
                  value={msgContent}
                  onChange={(e) => setMsgContent(e.target.value)}
                  rows={3}
                  required
                  placeholder="Votre message…"
                  className={`${inputCls} resize-none w-full`}
                />
                {error && (
                  <p className="bg-[var(--color-accent)]/10 border border-[var(--color-accent)]/30 text-[var(--color-accent)] font-mono text-xs px-4 py-3">
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={msgSending || !msgContent.trim()}
                  className="self-start bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] disabled:opacity-50 disabled:cursor-not-allowed text-white font-display uppercase tracking-widest text-sm px-8 py-3 transition-colors"
                >
                  {msgSending ? "Envoi…" : "Envoyer"}
                </button>
              </form>
            </>
          )}
        </div>

        {/* ── Coordonnées ────────────────────────────────────────────── */}
        <aside className="flex flex-col gap-6">
          <div>
            <p className="font-mono text-xs text-[var(--color-accent)] uppercase tracking-widest mb-4">
              Coordonnées
            </p>

            <div className="flex flex-col gap-5">
              {/* Adresse */}
              <div className="flex gap-3">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-[var(--color-muted)] shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                </svg>
                <div>
                  <p className="font-display text-xs uppercase tracking-wider text-[var(--color-text)]">Atelier</p>
                  <p className="text-[var(--color-muted)] text-sm mt-0.5">Oran, Milinium</p>
                </div>
              </div>

              {/* Téléphone */}
              <div className="flex gap-3">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-[var(--color-muted)] shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                </svg>
                <div>
                  <p className="font-display text-xs uppercase tracking-wider text-[var(--color-text)]">Téléphone</p>
                  <a href="tel:+213555000000" className="font-mono text-sm text-[var(--color-muted)] hover:text-[var(--color-text)] transition-colors">
                    +213 791269556
                  </a>
                </div>
              </div>

              {/* Email */}
              <div className="flex gap-3">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-[var(--color-muted)] shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                </svg>
                <div>
                  <p className="font-display text-xs uppercase tracking-wider text-[var(--color-text)]">E-mail</p>
                  <a href="mailto:Amine2014amine31@gmail.com" className="text-[var(--color-accent-2)] hover:underline text-sm">
                    Amine2014amine31@gmail.com
                  </a>
                </div>
              </div>

              {/* Horaires */}
              <div className="flex gap-3">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-[var(--color-muted)] shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <p className="font-display text-xs uppercase tracking-wider text-[var(--color-text)]">Horaires</p>
                  <p className="text-[var(--color-muted)] text-sm mt-0.5">Dim — Jeu : 8h — 17h</p>
                </div>
              </div>
            </div>
          </div>
        </aside>

      </div>
    </main>
  );
};

export default Contact;
