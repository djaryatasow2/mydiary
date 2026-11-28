import { useEffect, useRef, useState } from 'react';
import { RotateCcw, Send, Sparkles } from 'lucide-react';
import { api, errorText } from '../api.js';
import { ErrorMsg, PageHeader, cn, inputClass } from '../components/ui.jsx';

const GREETING =
  "Bonjour 🌷 Je suis là pour t'aider à mettre des mots sur tes pensées, prendre du recul ou préparer une prochaine entrée.";

const SUGGESTIONS = [
  'Comment puis-je mieux relire ma journée ?',
  'Aide-moi à trouver une idée positive.',
  'Écris-moi une invitation douce à prendre une pause.',
];

function Bubble({ role, children }) {
  const mine = role === 'user';
  return (
    <div className={cn('flex', mine ? 'justify-end' : 'justify-start')}>
      <p className={cn(
        'max-w-[85%] whitespace-pre-wrap rounded-xl px-4 py-3 leading-6',
        mine ? 'bg-primary font-semibold text-on-primary' : 'bg-lavender-tint text-on-surface'
      )}>
        {children}
      </p>
    </div>
  );
}

export default function Assistant() {
  const [messages, setMessages] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [input, setInput] = useState('');
  const [includeJournal, setIncludeJournal] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const bottom = useRef(null);

  // Reprend la dernière conversation
  useEffect(() => {
    api('/ai/conversations/latest/')
      .then((c) => { setConversationId(c.id); setMessages(c.messages); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, sending]);

  const send = async (text) => {
    const message = text.trim();
    if (!message || sending) return;
    setError(''); setInput(''); setSending(true);
    setMessages((m) => [...m, { id: `tmp-${Date.now()}`, role: 'user', content: message }]);
    try {
      const res = await api('/ai/chat/', {
        method: 'POST',
        body: { message, conversation_id: conversationId, include_journal: includeJournal },
      });
      setConversationId(res.conversation_id);
      setMessages((m) => [...m, res.reply]);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setSending(false);
    }
  };

  const reset = async () => {
    if (messages.length && !window.confirm('Effacer cette conversation ?')) return;
    try { await api('/ai/conversations/latest/', { method: 'DELETE' }); } catch { /* ignore */ }
    setMessages([]); setConversationId(null); setError('');
  };

  return (
    <div className="flex h-[100dvh] flex-col">
      <PageHeader title="Compagne IA" back="/" right={
        <button aria-label="Nouvelle conversation" onClick={reset}
          className="rounded-full p-2 text-primary hover:bg-blush-tint"><RotateCcw size={20} /></button>} />

      <div className="flex-1 space-y-3 overflow-y-auto px-5 pb-4">
        <div className="flex items-start gap-3 rounded-xl bg-lavender-tint p-4">
          <span className="rounded-full bg-secondary p-2 text-on-secondary"><Sparkles size={18} /></span>
          <div className="text-sm text-on-surface-variant">
            <p className="font-display text-2xl font-semibold text-secondary">Un espace pour réfléchir</p>
            <p>Tes entrées privées ne sont jamais envoyées à l'IA.</p>
            <label className="mt-2 flex items-center gap-2">
              <input type="checkbox" className="h-4 w-4 accent-[var(--primary)]" checked={includeJournal}
                onChange={(e) => setIncludeJournal(e.target.checked)} />
              Lui permettre de lire mes dernières entrées non privées
            </label>
          </div>
        </div>

        <Bubble role="assistant">{GREETING}</Bubble>
        {messages.map((m) => <Bubble key={m.id} role={m.role}>{m.content}</Bubble>)}
        {sending && <Bubble role="assistant">…</Bubble>}

        {messages.length === 0 && (
          <div className="flex flex-col gap-2 pt-2">
            {SUGGESTIONS.map((s) => (
              <button key={s} onClick={() => send(s)}
                className="rounded-lg bg-surface-container-lowest px-4 py-3 text-left text-sm text-on-surface-variant shadow-soft active:scale-[0.98]">
                {s}
              </button>
            ))}
          </div>
        )}
        <div ref={bottom} />
      </div>

      <div className="pb-safe border-t border-outline-variant bg-background px-4 pt-3">
        <ErrorMsg>{error}</ErrorMsg>
        <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); send(input); }}>
          <input className={cn(inputClass, 'rounded-full')} placeholder="Partage ce qui est sur ton cœur…"
            value={input} maxLength={2000} onChange={(e) => setInput(e.target.value)} />
          <button aria-label="Envoyer" disabled={sending || !input.trim()}
            className="rounded-full bg-primary px-5 text-on-primary disabled:opacity-50 active:scale-95">
            <Send size={20} />
          </button>
        </form>
      </div>
    </div>
  );
}
