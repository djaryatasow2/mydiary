import { useState } from 'react';
import { LogOut } from 'lucide-react';
import { api, errorText } from '../api.js';
import { useAuth } from '../auth.jsx';
import { Button, Card, ErrorMsg, PageHeader, inputClass } from '../components/ui.jsx';

export default function Profile() {
  const { user, setUser, logout } = useAuth();
  const [form, setForm] = useState({
    first_name: user.first_name || '',
    timezone: user.timezone,
    reminder_time: (user.reminder_time || '21:00').slice(0, 5),
    reminders_enabled: user.reminders_enabled,
  });
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const save = async (e) => {
    e.preventDefault();
    setMsg(''); setError('');
    try {
      setUser(await api('/auth/me/', { method: 'PATCH', body: form }));
      setMsg('Enregistré 🌷');
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <>
      <PageHeader title="Mon profil" />
      <form onSubmit={save} className="flex flex-col gap-4 px-5">
        <Card className="flex flex-col gap-3">
          <p className="text-sm text-on-surface-variant">@{user.username} · {user.email}</p>
          <input className={inputClass} placeholder="Prénom" value={form.first_name}
            onChange={(e) => setForm({ ...form, first_name: e.target.value })} />
          <input className={inputClass} placeholder="Fuseau horaire (ex : Africa/Nouakchott)" value={form.timezone}
            onChange={(e) => setForm({ ...form, timezone: e.target.value })} />
        </Card>

        <Card className="flex flex-col gap-3 bg-lavender-tint">
          <label className="flex items-center justify-between font-semibold">
            Rappel quotidien d'écriture
            <input type="checkbox" className="h-5 w-5 accent-[var(--primary)]" checked={form.reminders_enabled}
              onChange={(e) => setForm({ ...form, reminders_enabled: e.target.checked })} />
          </label>
          <input type="time" className={inputClass} value={form.reminder_time}
            onChange={(e) => setForm({ ...form, reminder_time: e.target.value })} />
          <p className="text-xs text-on-surface-variant">
            Les notifications arriveront à l'étape « notifications ». Le réglage est déjà sauvegardé.
          </p>
        </Card>

        <ErrorMsg>{error}</ErrorMsg>
        {msg && <p className="text-center font-semibold text-success">{msg}</p>}
        <Button>Enregistrer</Button>
        <Button type="button" variant="ghost" onClick={logout}><LogOut size={18} /> Se déconnecter</Button>
      </form>
    </>
  );
}
