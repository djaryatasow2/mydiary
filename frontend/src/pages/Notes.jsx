import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FolderPlus, Pin, Plus, Search, Trash2, X } from 'lucide-react';
import { api, errorText } from '../api.js';
import { NOTE_COLORS } from '../moods.js';
import { Button, Chip, ErrorMsg, PageHeader, Spinner, cn, inputClass } from '../components/ui.jsx';

function NoteSheet({ note, folders, currentFolder, onClose }) {
  const qc = useQueryClient();
  const isNew = !note.id;
  const [form, setForm] = useState({
    title: note.title || '', content: note.content || '',
    color: note.color || NOTE_COLORS[0], is_pinned: !!note.is_pinned,
    folder: note.folder ?? currentFolder ?? '',
  });
  const [error, setError] = useState('');

  const done = () => {
    qc.invalidateQueries({ queryKey: ['notes'] });
    qc.invalidateQueries({ queryKey: ['folders'] });
    onClose();
  };

  const save = useMutation({
    mutationFn: () => api(isNew ? '/notes/items/' : `/notes/items/${note.id}/`, {
      method: isNew ? 'POST' : 'PATCH', body: { ...form, folder: form.folder || null },
    }),
    onSuccess: done,
    onError: (e) => setError(errorText(e)),
  });
  const remove = useMutation({
    mutationFn: () => api(`/notes/items/${note.id}/`, { method: 'DELETE' }),
    onSuccess: done,
  });

  return (
    <div className="fixed inset-0 z-30 flex items-end bg-black/40" onClick={onClose}>
      <div className="rise mx-auto flex max-h-[90vh] w-full max-w-md flex-col gap-3 overflow-y-auto rounded-t-xl p-5"
        style={{ background: form.color, color: '#1C1B1A' }} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2">
          <input className="flex-1 bg-transparent font-display text-3xl font-bold placeholder:text-black/40 focus:outline-none"
            placeholder="Titre" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <button aria-label="Épingler" onClick={() => setForm({ ...form, is_pinned: !form.is_pinned })}
            className={cn('rounded-full p-2', form.is_pinned ? 'bg-black/15' : '')}><Pin size={20} /></button>
          <button aria-label="Fermer" onClick={onClose} className="rounded-full p-2"><X size={20} /></button>
        </div>
        <textarea className="min-h-48 resize-none bg-transparent leading-7 placeholder:text-black/40 focus:outline-none"
          placeholder="Écris ici…" value={form.content}
          onChange={(e) => setForm({ ...form, content: e.target.value })} />
        <div className="flex items-center gap-2">
          {NOTE_COLORS.map((c) => (
            <button key={c} aria-label={`Couleur ${c}`} onClick={() => setForm({ ...form, color: c })}
              className={cn('h-8 w-8 rounded-full border-2', form.color === c ? 'border-black/60' : 'border-black/10')}
              style={{ background: c }} />
          ))}
        </div>
        <select className="rounded-md border border-black/10 bg-white/60 px-3 py-2 text-sm"
          value={form.folder} onChange={(e) => setForm({ ...form, folder: e.target.value })}>
          <option value="">Sans dossier</option>
          {folders.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
        </select>
        {error && <p className="text-sm text-red-800">{error}</p>}
        <div className="flex gap-2">
          {!isNew && (
            <button aria-label="Supprimer" className="rounded-full bg-white/60 p-3 text-red-800"
              onClick={() => window.confirm('Supprimer cette note ?') && remove.mutate()}><Trash2 size={18} /></button>
          )}
          <button className="flex-1 rounded-full bg-[#8C4A60] py-3 text-sm font-bold text-white disabled:opacity-50"
            disabled={save.isPending} onClick={() => save.mutate()}>Enregistrer</button>
        </div>
      </div>
    </div>
  );
}

export default function Notes() {
  const qc = useQueryClient();
  const [folder, setFolder] = useState('');
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState(null);
  const [newFolder, setNewFolder] = useState(null); // null = fermé, string = en saisie
  const [error, setError] = useState('');

  const folders = useQuery({ queryKey: ['folders'], queryFn: () => api('/notes/folders/') });

  const params = new URLSearchParams();
  if (folder) params.set('folder', folder);
  if (q) params.set('search', q);
  const notes = useQuery({ queryKey: ['notes', folder, q], queryFn: () => api(`/notes/items/?${params}`) });

  const addFolder = useMutation({
    mutationFn: (name) => api('/notes/folders/', { method: 'POST', body: { name } }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['folders'] }); setNewFolder(null); },
    onError: (e) => setError(errorText(e)),
  });

  return (
    <>
      <PageHeader title="Mes notes" right={
        <button aria-label="Nouveau dossier" onClick={() => setNewFolder('')}
          className="rounded-full p-2 text-primary hover:bg-blush-tint"><FolderPlus size={22} /></button>} />
      <div className="flex flex-col gap-4 px-5">
        <div className="relative">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-outline" />
          <input className={`${inputClass} pl-11`} placeholder="Rechercher une note…" value={q}
            onChange={(e) => setQ(e.target.value)} />
        </div>

        {newFolder !== null && (
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); newFolder.trim() && addFolder.mutate(newFolder.trim()); }}>
            <input autoFocus className={inputClass} placeholder="Nom du dossier" value={newFolder}
              onChange={(e) => setNewFolder(e.target.value)} />
            <Button variant="tonal" className="px-4">OK</Button>
          </form>
        )}
        <ErrorMsg>{error}</ErrorMsg>

        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
          <Chip active={!folder} onClick={() => setFolder('')}>Toutes</Chip>
          {folders.data?.map((f) => (
            <Chip key={f.id} active={folder === String(f.id)} onClick={() => setFolder(String(f.id))}>
              {f.name} · {f.notes_count}
            </Chip>
          ))}
        </div>

        {notes.isLoading && <Spinner />}
        {notes.data?.results.length === 0 && (
          <p className="py-8 text-center text-on-surface-variant">Aucune note pour l'instant ✎</p>
        )}
        <div className="grid grid-cols-2 gap-3">
          {notes.data?.results.map((n) => (
            <button key={n.id} onClick={() => setEditing(n)}
              className="flex min-h-32 flex-col gap-1 rounded-lg p-4 text-left shadow-soft transition active:scale-95"
              style={{ background: n.color, color: '#1C1B1A' }}>
              <span className="flex items-start justify-between gap-1">
                <span className="font-display text-2xl font-bold leading-6">{n.title || 'Sans titre'}</span>
                {n.is_pinned && <Pin size={14} className="mt-1 shrink-0" />}
              </span>
              <span className="line-clamp-4 text-sm opacity-75">{n.content}</span>
            </button>
          ))}
        </div>
      </div>

      <button aria-label="Nouvelle note" onClick={() => setEditing({})}
        className="fixed bottom-24 right-5 z-10 rounded-full bg-primary p-4 text-on-primary shadow-lift active:scale-95">
        <Plus size={26} />
      </button>

      {editing && (
        <NoteSheet note={editing} folders={folders.data || []} currentFolder={folder}
          onClose={() => setEditing(null)} />
      )}
    </>
  );
}
