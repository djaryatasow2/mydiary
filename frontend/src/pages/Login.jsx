import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { errorText } from '../api.js';
import { Button, ErrorMsg, inputClass } from '../components/ui.jsx';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      await login(form.username, form.password);
      navigate('/');
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  const demoLogin = async () => {
    setForm({ username: 'demo', password: 'Demo1234!' });
    setBusy(true); setError('');
    try {
      await login('demo', 'Demo1234!');
      navigate('/');
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-6 bg-blush-tint px-6">
      <div className="text-center">
        <h1 className="font-display text-6xl font-bold text-primary">MyDiary</h1>
        <p className="mt-1 text-on-surface-variant">Ton petit coin à toi, doux et tranquille.</p>
      </div>
      <form onSubmit={submit} className="flex flex-col gap-3 rounded-xl bg-cream-paper p-5 shadow-soft">
        <input className={inputClass} placeholder="Nom d'utilisateur" autoComplete="username"
          value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required />
        <input className={inputClass} type="password" placeholder="Mot de passe" autoComplete="current-password"
          value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        <ErrorMsg>{error}</ErrorMsg>
        <Button disabled={busy}>{busy ? 'Connexion…' : 'Se connecter'}</Button>
      </form>
      <div className="rounded-xl border border-outline-variant bg-lavender-tint p-4 text-center">
        <p className="text-sm font-bold text-secondary">Envie de découvrir ?</p>
        <p className="mt-1 text-sm text-on-surface-variant">
          Compte démo : <span className="font-mono">demo</span> / <span className="font-mono">Demo1234!</span>
        </p>
        <Button type="button" variant="lavender" className="mt-3 w-full" onClick={demoLogin} disabled={busy}>
          {busy ? 'Connexion…' : 'Entrer dans la démo'}
        </Button>
      </div>
      <p className="text-center text-sm text-on-surface-variant">
        Pas encore de compte ? <Link to="/register" className="font-bold text-primary">Créer un compte</Link>
      </p>
    </div>
  );
}
