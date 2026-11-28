import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { errorText } from '../api.js';
import { Button, ErrorMsg, inputClass } from '../components/ui.jsx';

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    first_name: '', username: '', email: '', password: '',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-6 bg-lavender-tint px-6">
      <div className="text-center">
        <h1 className="font-display text-5xl font-bold text-primary">Bienvenue ✿</h1>
        <p className="mt-1 text-on-surface-variant">Crée ton journal en quelques secondes.</p>
      </div>
      <form onSubmit={submit} className="flex flex-col gap-3 rounded-xl bg-cream-paper p-5 shadow-soft">
        <input className={inputClass} placeholder="Ton prénom" value={form.first_name} onChange={set('first_name')} />
        <input className={inputClass} placeholder="Nom d'utilisateur" autoComplete="username"
          value={form.username} onChange={set('username')} required />
        <input className={inputClass} type="email" placeholder="Email" autoComplete="email"
          value={form.email} onChange={set('email')} required />
        <input className={inputClass} type="password" placeholder="Mot de passe (8 caractères min.)"
          autoComplete="new-password" value={form.password} onChange={set('password')} required />
        <ErrorMsg>{error}</ErrorMsg>
        <Button disabled={busy}>{busy ? 'Création…' : 'Créer mon compte'}</Button>
      </form>
      <p className="text-center text-sm text-on-surface-variant">
        Déjà un compte ? <Link to="/login" className="font-bold text-primary">Se connecter</Link>
      </p>
    </div>
  );
}
