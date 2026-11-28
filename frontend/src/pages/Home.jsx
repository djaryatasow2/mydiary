import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, CircleDot, Flame, Gift, Mail, MoonStar, PenLine, Sparkles } from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { Button, Card, Spinner } from '../components/ui.jsx';
import EntryCard from '../components/EntryCard.jsx';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Bonjour';
  if (h < 18) return 'Bon après-midi';
  return 'Bonsoir';
}

const SHORTCUTS = [
  { to: '/quran', label: 'Coran', icon: BookOpen, cls: 'bg-secondary-container text-on-secondary-container' },
  { to: '/islam', label: 'Islam', icon: MoonStar, cls: 'bg-tertiary-container text-on-tertiary-container' },
  { to: '/tasbih', label: 'Tasbih', icon: CircleDot, cls: 'bg-primary-container text-on-primary-container' },
  { to: '/dates', label: 'Dates', icon: Gift, cls: 'bg-tertiary-container text-on-tertiary-container' },
  { to: '/letters', label: 'Lettres', icon: Mail, cls: 'bg-secondary-container text-on-secondary-container' },
  { to: '/ai', label: 'Compagne IA', icon: Sparkles, cls: 'bg-primary-container text-on-primary-container' },
];

export default function Home() {
  const { user } = useAuth();
  const stats = useQuery({ queryKey: ['stats'], queryFn: () => api('/journal/entries/stats/') });
  const recent = useQuery({ queryKey: ['entries', 'recent'], queryFn: () => api('/journal/entries/') });

  const s = stats.data;
  return (
    <div className="flex flex-col gap-6 px-5 pt-6">
      <div>
        <p className="text-on-surface-variant">{greeting()},</p>
        <h1 className="font-display text-[40px] font-bold leading-10 text-primary">
          {user.first_name || user.username} ✿
        </h1>
      </div>

      <Card className="flex items-center gap-4 bg-tertiary-container">
        <Flame size={36} className="text-tertiary" />
        <div className="flex-1">
          <p className="tabular text-2xl font-bold text-on-tertiary-container">
            {s ? `${s.streak} jour${s.streak > 1 ? 's' : ''}` : '…'}
          </p>
          <p className="text-sm text-on-tertiary-container">
            {s?.wrote_today ? "Tu as écrit aujourd'hui, bravo 💛" : "Tu n'as pas encore écrit aujourd'hui"}
          </p>
        </div>
      </Card>

      {s && !s.wrote_today && (
        <Link to="/journal/new">
          <Button className="w-full"><PenLine size={18} /> Écrire mon entrée du jour</Button>
        </Link>
      )}

      <div className="grid grid-cols-3 gap-3">
        {SHORTCUTS.map(({ to, label, icon: Icon, cls }) => (
          <Link key={to} to={to}
            className={`flex flex-col items-center gap-2 rounded-lg p-4 text-sm font-bold shadow-soft ${cls}`}>
            <Icon size={24} /> {label}
          </Link>
        ))}
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="font-display text-[26px] font-semibold text-primary">Dernières entrées</h2>
        {recent.isLoading && <Spinner />}
        {recent.data?.results.length === 0 && (
          <p className="text-on-surface-variant">Ton journal est encore vide. Commence par une phrase 🌷</p>
        )}
        {recent.data?.results.slice(0, 3).map((e) => <EntryCard key={e.id} entry={e} />)}
      </section>
    </div>
  );
}
