import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, ChevronRight, CircleDot, MoonStar, Search } from 'lucide-react';
import { api } from '../api.js';
import { Card, PageHeader, Spinner, inputClass } from '../components/ui.jsx';

const REVELATION = {
  Meccan: 'Mecquoise',
  Medinan: 'Médinoise',
};

export default function QuranList() {
  const [q, setQ] = useState('');
  const { data, isLoading, isError } = useQuery({
    queryKey: ['quran-surahs'],
    queryFn: () => api('/quran/surahs/'),
  });

  const last = Number(localStorage.getItem('md_quran_last') || 0);
  const surahs = data?.surahs || [];
  const lastSurah = surahs.find((s) => s.number === last);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return surahs;
    return surahs.filter((s) => (
      String(s.number) === needle
      || s.name.includes(q.trim())
      || s.englishName.toLowerCase().includes(needle)
      || s.frenchName.toLowerCase().includes(needle)
      || s.englishNameTranslation.toLowerCase().includes(needle)
    ));
  }, [surahs, q]);

  return (
    <>
      <PageHeader title="Le Coran" right={
        <div className="flex items-center gap-1">
          <Link to="/islam" aria-label="Ouvrir le guide islamique"
            className="rounded-full p-2 text-primary hover:bg-blush-tint">
            <MoonStar size={22} />
          </Link>
          <Link to="/tasbih" aria-label="Ouvrir le Tasbih"
            className="rounded-full p-2 text-primary hover:bg-blush-tint">
            <CircleDot size={22} />
          </Link>
        </div>
      } />

      <div className="flex flex-col gap-4 px-5">
        {lastSurah && (
          <Link to={`/quran/${lastSurah.number}`}>
            <Card className="flex items-center gap-4 bg-lavender-tint">
              <span className="rounded-full bg-secondary p-3 text-on-secondary"><BookOpen size={22} /></span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-secondary">Reprendre la lecture</p>
                <p className="truncate font-display text-2xl font-bold text-secondary">
                  {lastSurah.frenchName}
                </p>
                <p className="text-xs text-on-surface-variant">
                  Sourate {lastSurah.number} · {lastSurah.numberOfAyahs} versets
                </p>
              </div>
              <ChevronRight size={20} className="text-secondary" />
            </Card>
          </Link>
        )}

        <div className="relative">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-outline" />
          <input
            className={`${inputClass} pl-11`}
            placeholder="Rechercher une sourate…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>

        {isLoading && <Spinner />}
        {isError && (
          <p className="rounded-md bg-error-container px-4 py-3 text-sm text-on-error-container">
            Impossible de charger le Coran. Vérifie que le backend est lancé.
          </p>
        )}

        {!isLoading && !isError && (
          <p className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
            {filtered.length} sourate{filtered.length > 1 ? 's' : ''}
          </p>
        )}

        <div className="flex flex-col gap-2">
          {filtered.map((surah) => (
            <Link key={surah.number} to={`/quran/${surah.number}`}>
              <Card className="flex items-center gap-3 p-3 transition active:scale-[0.99]">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-container text-sm font-bold text-on-primary-container">
                  {surah.number}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="truncate font-bold">{surah.frenchName}</p>
                    <p dir="rtl" className="shrink-0 font-arabic text-xl text-primary">{surah.name}</p>
                  </div>
                  <p className="truncate text-xs text-on-surface-variant">
                    {surah.englishName} · {surah.numberOfAyahs} versets · {REVELATION[surah.revelationType] || surah.revelationType}
                  </p>
                </div>
                <ChevronRight size={18} className="shrink-0 text-outline" />
              </Card>
            </Link>
          ))}
        </div>

        {!isLoading && !isError && filtered.length === 0 && (
          <p className="py-8 text-center text-on-surface-variant">Aucune sourate trouvée 🌷</p>
        )}

        <p className="pb-2 text-center text-[11px] leading-4 text-on-surface-variant">
          Texte : Tanzil / AlQuran Cloud · Traduction : Muhammad Hamidullah · Récitation : choix parmi 20 récitateurs via EveryAyah
        </p>
      </div>
    </>
  );
}
