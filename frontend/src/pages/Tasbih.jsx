import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, CircleDot, Minus, RotateCcw } from 'lucide-react';
import { Card, PageHeader, cn, inputClass } from '../components/ui.jsx';

const PRESETS = [
  {
    id: 'subhanallah',
    arabic: 'سُبْحَانَ اللَّهِ',
    latin: 'SubhanAllah',
    french: 'Gloire à Allah',
    target: 33,
  },
  {
    id: 'alhamdulillah',
    arabic: 'الْحَمْدُ لِلَّهِ',
    latin: 'Alhamdulillah',
    french: 'Louange à Allah',
    target: 33,
  },
  {
    id: 'allahuakbar',
    arabic: 'اللَّهُ أَكْبَرُ',
    latin: 'Allahu Akbar',
    french: 'Allah est le plus grand',
    target: 34,
  },
  {
    id: 'tahlil',
    arabic: 'لَا إِلَهَ إِلَّا اللَّهُ',
    latin: 'La ilaha illa Allah',
    french: 'Il n’y a de divinité qu’Allah',
    target: 100,
  },
  {
    id: 'istighfar',
    arabic: 'أَسْتَغْفِرُ اللَّهَ',
    latin: 'Astaghfirullah',
    french: 'Je demande pardon à Allah',
    target: 100,
  },
];

const STORAGE_KEY = 'md_tasbih';
const todayKey = () => new Date().toLocaleDateString('en-CA');

function initialState() {
  const fresh = {
    date: todayKey(),
    selectedId: PRESETS[0].id,
    count: 0,
    cycles: 0,
    total: 0,
    target: PRESETS[0].target,
  };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (!saved || saved.date !== fresh.date) return fresh;
    return { ...fresh, ...saved };
  } catch {
    return fresh;
  }
}

export default function Tasbih() {
  const [state, setState] = useState(initialState);

  const preset = useMemo(
    () => PRESETS.find((item) => item.id === state.selectedId) || PRESETS[0],
    [state.selectedId]
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const progress = state.target > 0 ? Math.min(state.count / state.target, 1) : 0;

  const tap = () => {
    const completed = state.count + 1 >= state.target;
    if (navigator.vibrate) navigator.vibrate(completed ? [60, 40, 60] : 12);
    setState((previous) => ({
      ...previous,
      count: completed ? 0 : previous.count + 1,
      cycles: completed ? previous.cycles + 1 : previous.cycles,
      total: previous.total + 1,
    }));
  };

  const selectPreset = (item) => {
    setState((previous) => ({
      ...previous,
      selectedId: item.id,
      target: item.target,
      count: 0,
      cycles: 0,
    }));
  };

  const reset = () => {
    setState((previous) => ({ ...previous, count: 0, cycles: 0 }));
  };

  const setTarget = (value) => {
    const target = Math.max(1, Math.min(10000, Number(value) || 1));
    setState((previous) => ({ ...previous, target, count: 0 }));
  };

  return (
    <>
      <PageHeader title="Tasbih" back="/quran" right={
        <Link to="/quran" aria-label="Retour au Coran"
          className="rounded-full p-2 text-primary hover:bg-blush-tint">
          <BookOpen size={22} />
        </Link>
      } />

      <div className="flex flex-col gap-5 px-5 pb-8">
        <Card className="bg-lavender-tint text-center">
          <p dir="rtl" className="font-arabic text-3xl leading-10 text-secondary">{preset.arabic}</p>
          <p className="mt-1 font-display text-2xl font-bold text-secondary">{preset.latin}</p>
          <p className="text-sm text-on-surface-variant">{preset.french}</p>
        </Card>

        <div className="flex justify-center">
          <div
            className="h-64 w-64 rounded-full p-2 shadow-soft"
            style={{
              background: `conic-gradient(var(--primary) ${progress * 360}deg, var(--surface-container) 0deg)`,
            }}
          >
            <button
              type="button"
              onClick={tap}
              aria-label="Ajouter une invocation"
              className="flex h-full w-full flex-col items-center justify-center rounded-full bg-surface-container-lowest text-primary transition active:scale-[0.98]"
            >
              <span className="tabular font-display text-7xl font-bold">{state.count}</span>
              <span className="text-sm font-semibold text-on-surface-variant">sur {state.target}</span>
              <span className="mt-1 text-xs text-outline">Touche pour compter</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-lg bg-surface-container p-3">
            <p className="tabular text-2xl font-bold text-primary">{state.cycles}</p>
            <p className="text-xs text-on-surface-variant">cycles</p>
          </div>
          <div className="rounded-lg bg-surface-container p-3">
            <p className="tabular text-2xl font-bold text-primary">{state.total}</p>
            <p className="text-xs text-on-surface-variant">aujourd’hui</p>
          </div>
          <div className="rounded-lg bg-surface-container p-3">
            <p className="tabular text-2xl font-bold text-primary">{state.target}</p>
            <p className="text-xs text-on-surface-variant">objectif</p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setState((previous) => ({
              ...previous,
              count: Math.max(0, previous.count - 1),
              total: Math.max(0, previous.total - 1),
            }))}
            className="flex flex-1 items-center justify-center gap-2 rounded-full bg-surface-container px-4 py-3 text-sm font-bold text-on-surface-variant active:scale-95"
          >
            <Minus size={18} /> Corriger
          </button>
          <button
            type="button"
            onClick={reset}
            className="flex flex-1 items-center justify-center gap-2 rounded-full bg-surface-container px-4 py-3 text-sm font-bold text-on-surface-variant active:scale-95"
          >
            <RotateCcw size={18} /> Réinitialiser
          </button>
        </div>

        <div>
          <p className="mb-2 text-sm font-semibold text-on-surface-variant">Choisir un dhikr</p>
          <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
            {PRESETS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => selectPreset(item)}
                className={cn(
                  'min-w-40 shrink-0 rounded-xl border p-3 text-left transition active:scale-[0.98]',
                  state.selectedId === item.id
                    ? 'border-primary bg-primary-container text-on-primary-container'
                    : 'border-outline-variant bg-surface-container-lowest text-on-surface'
                )}
              >
                <p dir="rtl" className="font-arabic text-xl leading-8">{item.arabic}</p>
                <p className="mt-1 text-sm font-bold">{item.latin}</p>
                <p className="text-[11px] opacity-75">{item.target}×</p>
              </button>
            ))}
          </div>
        </div>

        <Card className="flex flex-col gap-3">
          <p className="text-sm font-semibold text-on-surface-variant">Objectif personnalisé</p>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="1"
              max="10000"
              value={state.target}
              onChange={(e) => setTarget(e.target.value)}
              className={cn(inputClass, 'w-32 text-center')}
              aria-label="Objectif"
            />
            <div className="flex flex-wrap gap-2">
              {[33, 99, 100, 1000].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setTarget(value)}
                  className={cn(
                    'rounded-full px-3 py-1.5 text-xs font-bold',
                    state.target === value
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container text-on-surface-variant'
                  )}
                >
                  {value}
                </button>
              ))}
            </div>
          </div>
          <p className="text-xs leading-5 text-on-surface-variant">
            Le compteur revient à zéro après chaque objectif atteint et ajoute un cycle.
            Tes chiffres sont conservés sur cet appareil pour la journée.
          </p>
        </Card>

        <p className="flex items-center justify-center gap-2 text-center text-xs text-on-surface-variant">
          <CircleDot size={14} /> Prends ton temps, la régularité compte plus que la quantité.
        </p>
      </div>
    </>
  );
}
