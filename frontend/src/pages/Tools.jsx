import { useEffect, useRef, useState } from 'react';
import { BellRing, Flag, Pause, Play, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { Button, Card, Chip, PageHeader, cn, inputClass } from '../components/ui.jsx';

/* ---------- bip sonore (Web Audio) ---------- */
function beep(times = 3) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    for (let i = 0; i < times; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 880;
      gain.gain.value = 0.2;
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.4);
      osc.stop(ctx.currentTime + i * 0.4 + 0.25);
    }
    setTimeout(() => ctx.close(), times * 400 + 500);
  } catch { /* audio indisponible */ }
}

function notify(text) {
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification('MyDiary', { body: text });
  }
}
function askNotifPermission() {
  if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission();
}

const pad = (n) => String(n).padStart(2, '0');

/* ---------- Minuteur ---------- */
function TimerTab() {
  const [minutes, setMinutes] = useState(25);
  const [remaining, setRemaining] = useState(25 * 60 * 1000);
  const [running, setRunning] = useState(false);
  const endAt = useRef(0);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => {
      const left = endAt.current - Date.now();
      if (left <= 0) {
        setRunning(false); setRemaining(0);
        beep(); notify('Ton minuteur est terminé 🌸');
      } else setRemaining(left);
    }, 250);
    return () => clearInterval(t);
  }, [running]);

  const pick = (m) => { setRunning(false); setMinutes(m); setRemaining(m * 60 * 1000); };
  const toggle = () => {
    if (running) { setRunning(false); return; }
    askNotifPermission();
    const left = remaining > 0 ? remaining : minutes * 60 * 1000;
    setRemaining(left);
    endAt.current = Date.now() + left;
    setRunning(true);
  };

  const total = Math.ceil(remaining / 1000);
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="tabular font-display text-8xl font-bold text-primary">
        {pad(Math.floor(total / 60))}:{pad(total % 60)}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {[5, 10, 25, 45].map((m) => (
          <Chip key={m} active={minutes === m} onClick={() => pick(m)}>{m} min</Chip>
        ))}
      </div>
      <input type="number" min="1" max="600" className={cn(inputClass, 'w-32 text-center')} value={minutes}
        onChange={(e) => pick(Math.max(1, Number(e.target.value) || 1))} aria-label="Minutes" />
      <div className="flex gap-3">
        <Button onClick={toggle}>{running ? <><Pause size={18} /> Pause</> : <><Play size={18} /> Démarrer</>}</Button>
        <Button variant="tonal" onClick={() => pick(minutes)} aria-label="Réinitialiser"><RotateCcw size={18} /></Button>
      </div>
    </div>
  );
}

/* ---------- Chronomètre ---------- */
function StopwatchTab() {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState([]);
  const base = useRef(0);
  const startedAt = useRef(0);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setElapsed(base.current + Date.now() - startedAt.current), 50);
    return () => clearInterval(t);
  }, [running]);

  const toggle = () => {
    if (running) { base.current = elapsed; setRunning(false); }
    else { startedAt.current = Date.now(); setRunning(true); }
  };
  const reset = () => { setRunning(false); setElapsed(0); base.current = 0; setLaps([]); };

  const fmt = (ms) => {
    const cs = Math.floor(ms / 10) % 100, s = Math.floor(ms / 1000) % 60, m = Math.floor(ms / 60000);
    return `${pad(m)}:${pad(s)}.${pad(cs)}`;
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="tabular font-display text-7xl font-bold text-secondary">{fmt(elapsed)}</div>
      <div className="flex gap-3">
        <Button variant="lavender" onClick={toggle}>
          {running ? <><Pause size={18} /> Pause</> : <><Play size={18} /> Démarrer</>}
        </Button>
        <Button variant="tonal" disabled={!running} onClick={() => setLaps([elapsed, ...laps])}><Flag size={18} /> Tour</Button>
        <Button variant="tonal" onClick={reset} aria-label="Réinitialiser"><RotateCcw size={18} /></Button>
      </div>
      <ol className="w-full">
        {laps.map((l, i) => (
          <li key={laps.length - i} className="tabular flex justify-between border-b border-outline-variant py-2 text-on-surface-variant">
            <span>Tour {laps.length - i}</span><span>{fmt(l)}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ---------- Alarmes (sonnent tant que l'app est ouverte) ---------- */
const KEY = 'mydiary.alarms';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };

function AlarmTab() {
  const [alarms, setAlarms] = useState(load);
  const [time, setTime] = useState('07:30');
  const [label, setLabel] = useState('');
  const [ringing, setRinging] = useState(null);
  const fired = useRef('');

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(alarms)); } catch { /* ignore */ }
  }, [alarms]);

  useEffect(() => {
    const t = setInterval(() => {
      const now = new Date();
      const hm = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
      const hit = alarms.find((a) => a.enabled && a.time === hm);
      if (!hit) return;
      const stamp = `${hit.id}-${now.toDateString()}-${hm}`;
      if (fired.current !== stamp) {
        fired.current = stamp;
        setRinging(hit);
        notify(hit.label || 'Alarme ⏰');
      }
    }, 1000);
    return () => clearInterval(t);
  }, [alarms]);

  useEffect(() => {
    if (!ringing) return;
    beep(3);
    const t = setInterval(() => beep(3), 2500);
    return () => clearInterval(t);
  }, [ringing]);

  const add = () => {
    askNotifPermission();
    setAlarms([...alarms, { id: Date.now(), time, label, enabled: true }].sort((a, b) => a.time.localeCompare(b.time)));
    setLabel('');
  };

  return (
    <div className="flex flex-col gap-4">
      {ringing && (
        <Card className="flex items-center gap-3 bg-primary-container">
          <BellRing className="text-primary" />
          <div className="flex-1">
            <p className="tabular text-xl font-bold">{ringing.time}</p>
            <p className="text-sm">{ringing.label || 'Alarme'}</p>
          </div>
          <Button onClick={() => setRinging(null)}>Arrêter</Button>
        </Card>
      )}

      <Card className="flex flex-col gap-3 bg-tertiary-container">
        <div className="flex gap-2">
          <input type="time" className={inputClass} value={time} onChange={(e) => setTime(e.target.value)} />
          <Button className="px-4" onClick={add} aria-label="Ajouter"><Plus size={20} /></Button>
        </div>
        <input className={inputClass} placeholder="Nom (ex : réveil, médicament)" value={label}
          onChange={(e) => setLabel(e.target.value)} />
      </Card>

      {alarms.length === 0 && <p className="text-center text-on-surface-variant">Aucune alarme pour l'instant ⏰</p>}
      {alarms.map((a) => (
        <Card key={a.id} className="flex items-center gap-3">
          <div className="flex-1">
            <p className="tabular text-3xl font-bold">{a.time}</p>
            <p className="text-sm text-on-surface-variant">{a.label || 'Alarme'}</p>
          </div>
          <input type="checkbox" className="h-6 w-6 accent-[var(--primary)]" checked={a.enabled} aria-label="Activer"
            onChange={() => setAlarms(alarms.map((x) => (x.id === a.id ? { ...x, enabled: !x.enabled } : x)))} />
          <button aria-label="Supprimer" className="rounded-full p-2 text-error"
            onClick={() => setAlarms(alarms.filter((x) => x.id !== a.id))}><Trash2 size={18} /></button>
        </Card>
      ))}
      <p className="text-center text-xs text-on-surface-variant">
        Les alarmes sonnent quand MyDiary est ouvert dans ton navigateur.
      </p>
    </div>
  );
}

export default function Tools() {
  const [tab, setTab] = useState('timer');
  return (
    <>
      <PageHeader title="Mon temps" />
      <div className="flex flex-col gap-6 px-5">
        <div className="flex justify-center gap-2">
          <Chip active={tab === 'timer'} onClick={() => setTab('timer')}>Minuteur</Chip>
          <Chip active={tab === 'stopwatch'} onClick={() => setTab('stopwatch')}>Chronomètre</Chip>
          <Chip active={tab === 'alarm'} onClick={() => setTab('alarm')}>Alarmes</Chip>
        </div>
        {tab === 'timer' && <TimerTab />}
        {tab === 'stopwatch' && <StopwatchTab />}
        {tab === 'alarm' && <AlarmTab />}
      </div>
    </>
  );
}
