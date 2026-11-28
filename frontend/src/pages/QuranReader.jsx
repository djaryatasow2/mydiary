import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ChevronLeft, ChevronRight, Eye, EyeOff, Mic2, Pause, Play, Repeat, RotateCcw, Volume2,
} from 'lucide-react';
import { api, errorText } from '../api.js';
import { Button, Card, ErrorMsg, PageHeader, Spinner, cn } from '../components/ui.jsx';
import { QURAN_RECITERS, getReciter, reciterAudioUrl } from '../quranReciters.js';

const REVELATION = {
  Meccan: 'Mecquoise',
  Medinan: 'Médinoise',
};

export default function QuranReader() {
  const { number } = useParams();
  const surahNumber = Number(number);
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['quran-surah', surahNumber],
    queryFn: () => api(`/quran/surahs/${surahNumber}/`),
    enabled: Number.isInteger(surahNumber) && surahNumber >= 1 && surahNumber <= 114,
  });

  const [current, setCurrent] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [reciterId, setReciterId] = useState(() => getReciter(localStorage.getItem('md_quran_reciter')).id);
  const [repeat, setRepeat] = useState(1);
  const [speed, setSpeed] = useState(1);
  const [autoPlay, setAutoPlay] = useState(true);
  const [showTranslation, setShowTranslation] = useState(true);
  const [showTransliteration, setShowTransliteration] = useState(true);
  const [audioError, setAudioError] = useState('');

  const reciter = getReciter(reciterId);
  const audioRef = useRef(null);
  const repeatLeft = useRef(1);
  const currentRef = useRef(null);
  const repeatRef = useRef(repeat);
  const autoPlayRef = useRef(autoPlay);
  const reciterRef = useRef(reciter);

  useEffect(() => { currentRef.current = current; }, [current]);
  useEffect(() => { repeatRef.current = repeat; }, [repeat]);
  useEffect(() => { autoPlayRef.current = autoPlay; }, [autoPlay]);
  useEffect(() => { reciterRef.current = reciter; }, [reciter]);

  const playAyah = useCallback((index) => {
    const audio = audioRef.current;
    const ayah = data?.ayahs?.[index];
    if (!audio || !ayah) return;
    setAudioError('');
    setCurrent(index);
    repeatLeft.current = repeatRef.current;
    audio.src = reciterAudioUrl(reciterRef.current, data.number, ayah.numberInSurah);
    audio.playbackRate = speed;
    const promise = audio.play();
    if (promise) promise.catch(() => setPlaying(false));
  }, [data, speed]);

  const handleEnded = () => {
    const audio = audioRef.current;
    if (!audio || !data) return;
    if (repeatLeft.current > 1) {
      repeatLeft.current -= 1;
      audio.currentTime = 0;
      audio.play().catch(() => setPlaying(false));
      return;
    }
    const next = (currentRef.current ?? -1) + 1;
    if (autoPlayRef.current && next < data.ayahs.length) {
      playAyah(next);
    } else {
      setPlaying(false);
    }
  };

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      return;
    }
    if (current === null) {
      playAyah(0);
      return;
    }
    audio.play().catch(() => setPlaying(false));
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
    setCurrent(null);
    setPlaying(false);
    setAudioError('');
  }, [surahNumber]);

  useEffect(() => {
    if (current !== null) {
      document.getElementById(`ayah-${current}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [current]);

  useEffect(() => {
    if (data) localStorage.setItem('md_quran_last', String(surahNumber));
  }, [data, surahNumber]);

  useEffect(() => () => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute('src');
    }
  }, []);

  const changeSpeed = (value) => {
    const next = Number(value);
    setSpeed(next);
    if (audioRef.current) audioRef.current.playbackRate = next;
  };

  const changeReciter = (nextId) => {
    const next = getReciter(nextId);
    reciterRef.current = next;
    setReciterId(next.id);
    localStorage.setItem('md_quran_reciter', next.id);
    setAudioError('');

    const audio = audioRef.current;
    if (!audio || !data || current === null) return;

    const ayah = data.ayahs[current];
    const wasPlaying = playing;
    audio.src = reciterAudioUrl(next, data.number, ayah.numberInSurah);
    audio.playbackRate = speed;
    if (wasPlaying) audio.play().catch(() => setPlaying(false));
  };

  if (isLoading) return <Spinner />;

  if (isError || !data) {
    return (
      <>
        <PageHeader title="Le Coran" back="/quran" />
        <div className="px-5">
          <ErrorMsg>{error ? errorText(error) : 'Sourate introuvable.'}</ErrorMsg>
        </div>
      </>
    );
  }

  const currentAyah = current !== null ? data.ayahs[current] : null;

  return (
    <>
      <PageHeader title="Le Coran" back="/quran" />

      <div className="flex flex-col gap-4 px-5 pb-40">
        <Card className="bg-lavender-tint">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-secondary">
                Sourate {data.number}
              </p>
              <h2 className="font-display text-3xl font-bold leading-8 text-secondary">
                {data.frenchName}
              </h2>
              <p className="mt-1 text-xs text-on-surface-variant">
                {data.englishName} · {data.numberOfAyahs} versets · {REVELATION[data.revelationType] || data.revelationType}
              </p>
            </div>
            <p dir="rtl" className="shrink-0 font-arabic text-3xl leading-10 text-primary">
              {data.name}
            </p>
          </div>
          {data.bismillah && (
            <p dir="rtl" className="mt-4 border-t border-outline-variant pt-4 text-center font-arabic text-2xl leading-10 text-on-surface">
              {data.bismillah}
            </p>
          )}
        </Card>

        <Card className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={togglePlay} className="px-5">
              {playing ? <><Pause size={18} /> Pause</> : <><Play size={18} /> Écouter</>}
            </Button>
            <button
              type="button"
              aria-label="Verset précédent"
              onClick={() => playAyah(Math.max(0, (current ?? 0) - 1))}
              className="rounded-full bg-surface-container p-3 text-on-surface-variant active:scale-95"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              aria-label="Verset suivant"
              onClick={() => playAyah(Math.min(data.ayahs.length - 1, (current ?? -1) + 1))}
              className="rounded-full bg-surface-container p-3 text-on-surface-variant active:scale-95"
            >
              <ChevronRight size={18} />
            </button>
            <button
              type="button"
              aria-label="Réinitialiser la récitation"
              onClick={() => {
                audioRef.current?.pause();
                setCurrent(null);
                setPlaying(false);
              }}
              className="rounded-full bg-surface-container p-3 text-on-surface-variant active:scale-95"
            >
              <RotateCcw size={18} />
            </button>
          </div>

          <div className="flex flex-col gap-2 text-xs font-semibold text-on-surface-variant">
            <label className="flex items-center gap-2">
              <Mic2 size={15} /> Récitateur
              <select
                value={reciter.id}
                onChange={(e) => changeReciter(e.target.value)}
                aria-label="Récitateur"
                className="min-w-0 flex-1 rounded-md border border-outline-variant bg-surface-container-lowest px-2 py-1.5 text-on-surface"
              >
                {QURAN_RECITERS.map((item) => (
                  <option key={item.id} value={item.id}>{item.name}</option>
                ))}
              </select>
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2">
                <Repeat size={15} /> Répéter
                <select
                  value={repeat}
                  onChange={(e) => setRepeat(Number(e.target.value))}
                  className="rounded-md border border-outline-variant bg-surface-container-lowest px-2 py-1 text-on-surface"
                >
                  <option value={1}>1×</option>
                  <option value={3}>3×</option>
                  <option value={5}>5×</option>
                </select>
              </label>
              <label className="flex items-center gap-2">
                <Volume2 size={15} /> Vitesse
                <select
                  value={speed}
                  onChange={(e) => changeSpeed(e.target.value)}
                  className="rounded-md border border-outline-variant bg-surface-container-lowest px-2 py-1 text-on-surface"
                >
                  <option value={0.75}>0,75×</option>
                  <option value={1}>1×</option>
                  <option value={1.25}>1,25×</option>
                </select>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={autoPlay}
                  onChange={(e) => setAutoPlay(e.target.checked)}
                  className="h-4 w-4 accent-[var(--primary)]"
                />
                Lecture continue
              </label>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setShowTranslation((value) => !value)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold',
                showTranslation ? 'bg-primary-container text-on-primary-container' : 'bg-surface-container text-on-surface-variant'
              )}
            >
              {showTranslation ? <EyeOff size={14} /> : <Eye size={14} />} Traduction
            </button>
            <button
              type="button"
              onClick={() => setShowTransliteration((value) => !value)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold',
                showTransliteration ? 'bg-primary-container text-on-primary-container' : 'bg-surface-container text-on-surface-variant'
              )}
            >
              {showTransliteration ? <EyeOff size={14} /> : <Eye size={14} />} Translittération
            </button>
          </div>

          {audioError && <ErrorMsg>{audioError}</ErrorMsg>}
          <p className="text-xs leading-5 text-on-surface-variant">
            Astuce : ralentis à 0,75× et répète 3 fois chaque verset pour mémoriser.
          </p>
        </Card>

        {data.ayahs.map((ayah, index) => (
          <article
            key={ayah.number}
            id={`ayah-${index}`}
            className={cn(
              'rounded-xl border p-4 transition',
              current === index
                ? 'border-primary bg-primary-container/20 shadow-soft'
                : 'border-outline-variant bg-surface-container-lowest'
            )}
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="rounded-full bg-surface-container px-2.5 py-1 text-xs font-bold text-on-surface-variant">
                {data.number}:{ayah.numberInSurah}
              </span>
              <button
                type="button"
                aria-label={`Écouter le verset ${ayah.numberInSurah}`}
                onClick={() => {
                  if (current === index && playing) {
                    audioRef.current?.pause();
                  } else {
                    playAyah(index);
                  }
                }}
                className="rounded-full bg-primary-container p-2 text-on-primary-container active:scale-95"
              >
                {current === index && playing ? <Pause size={16} /> : <Play size={16} />}
              </button>
            </div>

            <p dir="rtl" className="font-arabic text-right text-[28px] leading-[2.15] text-on-surface">
              {ayah.text}
            </p>
            {showTransliteration && (
              <p className="mt-3 text-sm italic leading-6 text-on-surface-variant">
                {ayah.transliteration}
              </p>
            )}
            {showTranslation && (
              <p className="mt-2 text-sm leading-6 text-on-surface">
                {ayah.translation}
              </p>
            )}
            {ayah.sajda && (
              <p className="mt-2 text-xs font-semibold text-secondary">۩ Verset de prosternation</p>
            )}
          </article>
        ))}
      </div>

      {currentAyah && (
        <div className="fixed inset-x-0 bottom-0 z-20 mx-auto max-w-md border-t border-outline-variant bg-surface-container-lowest px-4 py-3 shadow-lift">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label={playing ? 'Pause' : 'Lecture'}
              onClick={togglePlay}
              className="rounded-full bg-primary p-3 text-on-primary active:scale-95"
            >
              {playing ? <Pause size={20} /> : <Play size={20} />}
            </button>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">Verset {currentAyah.numberInSurah} · {reciter.name}</p>
              <p className="text-xs text-on-surface-variant">
                {playing ? 'Récitation en cours' : 'En pause'} · {repeat}× · {speed}×
              </p>
            </div>
            <button
              type="button"
              aria-label="Verset précédent"
              onClick={() => playAyah(Math.max(0, current - 1))}
              className="rounded-full bg-surface-container p-2 text-on-surface-variant active:scale-95"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              aria-label="Verset suivant"
              onClick={() => playAyah(Math.min(data.ayahs.length - 1, current + 1))}
              className="rounded-full bg-surface-container p-2 text-on-surface-variant active:scale-95"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}

      <audio
        ref={audioRef}
        onEnded={handleEnded}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => {
          setPlaying(false);
          setAudioError("L'audio de ce verset est indisponible. Vérifie ta connexion internet.");
        }}
        preload="none"
      />
    </>
  );
}
