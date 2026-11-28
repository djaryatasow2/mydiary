import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { MOODS, prettyDate } from '../moods.js';
import { Card } from './ui.jsx';

export default function EntryCard({ entry }) {
  const mood = MOODS[entry.mood];
  return (
    <Link to={`/journal/${entry.id}`}>
      <Card className="flex flex-col gap-2 transition active:scale-[0.98]">
        <div className="flex items-center gap-2 text-sm text-on-surface-variant">
          <span className="font-semibold capitalize">{prettyDate(entry.date)}</span>
          {mood && <span title={mood.label}>{mood.emoji}</span>}
          {entry.is_private && <Lock size={14} className="ml-auto" />}
        </div>
        {entry.title && <h3 className="text-base font-bold">{entry.title}</h3>}
        <p className="line-clamp-2 text-on-surface-variant">
          {entry.is_private ? 'Entrée privée' : entry.content}
        </p>
        {entry.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {entry.tags.map((t) => (
              <span key={t} className="rounded-full bg-lavender-tint px-2.5 py-0.5 text-xs font-semibold text-secondary">
                #{t}
              </span>
            ))}
          </div>
        )}
      </Card>
    </Link>
  );
}
