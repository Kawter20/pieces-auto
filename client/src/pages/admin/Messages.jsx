import { useState, useEffect } from "react";
import { useApi } from "../../hooks/useApi";

const AdminMessages = () => {
  const { get, post } = useApi();
  const [conversations, setConversations] = useState([]);
  const [selected,      setSelected]      = useState(null);  // userId
  const [thread,        setThread]        = useState([]);
  const [reply,         setReply]         = useState("");
  const [loading,       setLoading]       = useState(true);
  const [sending,       setSending]       = useState(false);

  const loadList = () =>
    get("/api/messages/admin/messages")
      .then((d) => setConversations(d.conversations || []))
      .finally(() => setLoading(false));

  const loadThread = (userId) => {
    setSelected(userId);
    get(`/api/messages/admin/messages/${userId}`)
      .then((d) => setThread(d.messages || []))
      .catch(() => {});
  };

  useEffect(() => { loadList(); }, []); // eslint-disable-line

  const sendReply = async (e) => {
    e.preventDefault();
    if (!reply.trim() || !selected) return;
    setSending(true);
    try {
      const res  = await post(`/api/messages/admin/messages/${selected}/reply`, { content: reply.trim() });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setReply("");
      loadThread(selected);
      loadList();
    } catch (err) { alert(err.message); }
    finally { setSending(false); }
  };

  const selectedClient = conversations.find((c) => c._id?._id === selected || c._id === selected);

  return (
    <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-10 flex flex-col gap-6">
      <div>
        <span className="font-mono text-xs text-[var(--color-accent)] uppercase tracking-widest">Admin</span>
        <h1 className="font-display text-3xl uppercase tracking-tight text-[var(--color-text)] mt-1">Messagerie</h1>
      </div>

      <div className="flex gap-6 flex-col md:flex-row" style={{ minHeight: "60vh" }}>

        {/* ── Liste conversations ──────────────────────────────────── */}
        <aside className="w-full md:w-72 shrink-0 flex flex-col gap-2">
          <p className="font-mono text-xs text-[var(--color-muted)] uppercase tracking-wider mb-2">Clients</p>
          {loading ? (
            <div className="flex flex-col gap-2">{[1,2,3].map(i => <div key={i} className="h-16 bg-[var(--color-surface)] animate-pulse" />)}</div>
          ) : conversations.length === 0 ? (
            <div className="border border-dashed border-[var(--color-border)] py-10 text-center">
              <p className="text-[var(--color-muted)] font-mono text-xs">Aucun message.</p>
            </div>
          ) : conversations.map((c) => {
            const client  = c._id;
            const userId  = client?._id || c._id;
            const isActive = selected === userId;
            return (
              <button key={userId} onClick={() => loadThread(userId)}
                className={`text-left p-4 border transition-all ${isActive ? "border-[var(--color-accent)] bg-[var(--color-accent)]/5" : "border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-muted)]"}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-display text-xs uppercase tracking-wider text-[var(--color-text)] truncate">
                      {client?.firstName} {client?.lastName}
                    </p>
                    <p className="font-mono text-[10px] text-[var(--color-muted)] truncate mt-0.5">
                      {c.lastMessage?.content?.slice(0, 40)}…
                    </p>
                  </div>
                  {c.unreadCount > 0 && (
                    <span className="shrink-0 w-5 h-5 bg-[var(--color-accent)] text-white font-mono text-[10px] flex items-center justify-center">
                      {c.unreadCount}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </aside>

        {/* ── Fil de conversation ──────────────────────────────────── */}
        <div className="flex-1 flex flex-col bg-[var(--color-surface)] border border-[var(--color-border)]">
          {!selected ? (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-[var(--color-border)] font-mono text-sm">Sélectionnez une conversation</p>
            </div>
          ) : (
            <>
              {/* En-tête */}
              <div className="px-5 py-3 border-b border-[var(--color-border)] flex items-center gap-3">
                <div>
                  <p className="font-display text-sm uppercase tracking-wider text-[var(--color-text)]">
                    {selectedClient?._id?.firstName || ""} {selectedClient?._id?.lastName || ""}
                  </p>
                  <p className="font-mono text-[10px] text-[var(--color-muted)]">
                    {selectedClient?._id?.email || ""}
                  </p>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-3 max-h-96">
                {thread.map((msg) => {
                  const isAdmin = msg.sender?.role === "admin";
                  return (
                    <div key={msg._id} className={`flex flex-col gap-1 ${isAdmin ? "items-end" : "items-start"}`}>
                      <div className={`max-w-[75%] px-4 py-2.5 text-sm leading-relaxed ${
                        isAdmin
                          ? "bg-[var(--color-accent)]/10 border border-[var(--color-accent)]/30 text-[var(--color-text)]"
                          : "bg-[var(--color-bg)] border border-[var(--color-border)] text-[var(--color-text)]"
                      }`}>
                        {msg.content}
                      </div>
                      <p className="font-mono text-[10px] text-[var(--color-muted)]">
                        {isAdmin ? "Vous" : msg.sender?.firstName} · {new Date(msg.createdAt).toLocaleString("fr-DZ")}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Réponse */}
              <form onSubmit={sendReply} className="border-t border-[var(--color-border)] p-4 flex gap-3">
                <textarea
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  rows={2}
                  placeholder="Votre réponse…"
                  className="flex-1 bg-[var(--color-bg)] border border-[var(--color-border)] focus:border-[var(--color-accent)] outline-none px-4 py-2.5 text-[var(--color-text)] placeholder-[var(--color-muted)] text-sm transition-colors resize-none"
                />
                <button type="submit" disabled={sending || !reply.trim()}
                  className="self-end bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] disabled:opacity-40 text-white font-display text-xs uppercase tracking-widest px-5 py-2.5 transition-colors">
                  {sending ? "…" : "Envoyer"}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </main>
  );
};

export default AdminMessages;
