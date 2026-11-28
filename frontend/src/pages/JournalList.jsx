import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Plus, Search } from 'lucide-react';
import { api } from '../api.js';
import { MOODS } from '../moods.js';
import { Chip, PageHeader, Spinner, inputClass } from '../components/ui.jsx';
import EntryCard from '../components/EntryCard.jsx';

export default function JournalList() {
  const [q, setQ] = useState('');
  const [mood, setMood] = useState('');

  const params = new URLSearchParams();
  if (q) params.set('search', q);
  if (mood) params.set('mood', mood);

  const { data, isLoading } = useQuery({
    queryKey: ['entries', q, mood],
    queryFn: () => api(`/journal/entries/?${params}`),
  });

  return (
    <>
      <PageHeader title="Mon journal" />
      <div className="flex flex-col gap-4 px-5">
        <div className="relative">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-outline" />
          <input className={`${inputClass} pl-11`} placeholder="Rechercher un souvenir…"
            value={q} onChange={(e) => setQ(e.target.value)} />
        </div>

        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
          <Chip active={!mood} onClick={() => setMood('')}>Toutes</Chip>
          {Object.entries(MOODS).map(([key, m]) => (
            <Chip key={key} active={mood === key} onClick={() => setMood(key)}>
              {m.emoji} {m.label}
            </Chip>
          ))}
        </div>

        {isLoading && <Spinner />}
        {data?.results.length === 0 && (
          <p className="py-8 text-center text-on-surface-variant">Rien ici pour le moment 🌷</p>
        )}
        <div className="flex flex-col gap-3">
          {data?.results.map((e) => <EntryCard key={e.id} entry={e} />)}
        </div>
      </div>

      <Link to="/journal/new" aria-label="Nouvelle entrée"
        className="fixed bottom-24 right-5 z-10 rounded-full bg-primary p-4 text-on-primary shadow-lift active:scale-95">
        <Plus size={26} />
      </Link>
    </>
  );
}
