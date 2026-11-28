import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Lock, Trash2 } from 'lucide-react';
import { api, errorText } from '../api.js';
import { MOODS, todayISO } from '../moods.js';
import { Button, Chip, ErrorMsg, PageHeader, Spinner, cn, inputClass } from '../components/ui.jsx';

export default function JournalEditor() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [form, setForm] = useState({
    date: todayISO(), title: '', content: '', mood: '', tags: '', is_private: false,
  });
  const [error, setError] = useState('');

  const entry = useQuery({
    queryKey: ['entry', id],
    queryFn: () => api(`/journal/entries/${id}/`),
    enabled: !isNew,
  });

  useEffect(() => {
    if (entry.data) {
      const e = entry.data;
      setForm({ date: e.date, title: e.title, content: e.content, mood: e.mood,
        tags: e.tags.join(', '), is_private: e.is_private });
    }
  }, [entry.data]);

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ['entries'] });
    qc.invalidateQueries({ queryKey: ['entry'] });
    qc.invalidateQueries({ queryKey: ['stats'] });
  };

  const save = useMutation({
    mutationFn: () => {
      const body = {
        date: form.date, title: form.title, content: form.content, mood: form.mood,
        is_private: form.is_private,
        tag_names: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      };
      return api(isNew ? '/journal/entries/' : `/journal/entries/${id}/`, {
        method: isNew ? 'POST' : 'PATCH', body,
      });
    },
    onSuccess: () => { refresh(); navigate('/journal'); },
    onError: (e) => setError(errorText(e)),
  });

  const remove = useMutation({
    mutationFn: () => api(`/journal/entries/${id}/`, { method: 'DELETE' }),
    onSuccess: () => { refresh(); navigate('/journal'); },
  });

  if (!isNew && entry.isLoading) return <Spinner />;

  return (
    <>
      <PageHeader title={isNew ? 'Nouvelle entrée' : "Modifier l'entrée"} back="/journal"
        right={!isNew && (
          <button aria-label="Supprimer" className="rounded-full p-2 text-error hover:bg-error-container"
            onClick={() => window.confirm('Supprimer cette entrée ?') && remove.mutate()}>
            <Trash2 size={20} />
          </button>
        )} />
      <form className="flex flex-col gap-4 px-5 pb-10"
        onSubmit={(e) => { e.preventDefault(); setError(''); save.mutate(); }}>
        <input type="date" className={inputClass} value={form.date}
          onChange={(e) => setForm({ ...form, date: e.target.value })} required />

        <div>
          <p className="mb-2 text-sm font-semibold text-on-surface-variant">Comment te sens-tu ?</p>
          <div className="flex flex-wrap gap-2">
            {Object.entries(MOODS).map(([key, m]) => (
              <Chip key={key} active={form.mood === key}
                onClick={() => setForm({ ...form, mood: form.mood === key ? '' : key })}>
                {m.emoji} {m.label}
              </Chip>
            ))}
          </div>
        </div>

        <input className={inputClass} placeholder="Un titre (facultatif)" value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })} />

        <textarea
          className={cn(inputClass, 'min-h-64 resize-y bg-cream-paper leading-7')}
          placeholder="Cher journal…" value={form.content} required
          onChange={(e) => setForm({ ...form, content: e.target.value })} />

        <input className={inputClass} placeholder="Tags : famille, voyage, gratitude" value={form.tags}
          onChange={(e) => setForm({ ...form, tags: e.target.value })} />

        <label className="flex items-center gap-3 text-on-surface-variant">
          <input type="checkbox" className="h-5 w-5 accent-[var(--primary)]" checked={form.is_private}
            onChange={(e) => setForm({ ...form, is_private: e.target.checked })} />
          <Lock size={16} /> Entrée privée
        </label>

        <ErrorMsg>{error}</ErrorMsg>
        <Button disabled={save.isPending}>{save.isPending ? 'Enregistrement…' : 'Enregistrer'}</Button>
      </form>
    </>
  );
}
