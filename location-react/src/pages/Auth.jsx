import React, { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ErrorNotice } from '../components/Feedback';
import Field from '../components/Field';

export default function Auth({ mode }) {
  const register = mode === 'register';
  const { user, authenticate } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', password_confirmation: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const from = location.state?.from?.startsWith('/') && !location.state.from.startsWith('//') ? location.state.from : null;
  const destination = from || (user?.is_admin ? '/admin' : '/reservations');
  if (user) return <Navigate to={destination} replace />;
  const submit = async e => {
    e.preventDefault(); setBusy(true); setError(null);
    try { const account = await authenticate(mode, form); navigate(from || (account.is_admin ? '/admin' : '/reservations'), { replace: true }); }
    catch (e) { setError(e); } finally { setBusy(false); }
  };
  return <div className="auth-page"><div className="surface auth-panel"><h1>{register ? 'Créer mon compte' : 'Heureux de vous retrouver.'}</h1><p>{register ? 'Préparez vos prochaines locations et suivez vos réservations.' : 'Connectez-vous pour retrouver vos réservations.'}</p><ErrorNotice error={error} /><form onSubmit={submit}>{register && <Field label="Nom complet" name="name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required autoComplete="name" maxLength={255} />}<Field label="Adresse e-mail" name="email" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required autoComplete="email" maxLength={255} /><Field label="Mot de passe" name="password" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required minLength={register ? 8 : undefined} autoComplete={register ? 'new-password' : 'current-password'} />{register && <Field label="Confirmer le mot de passe" name="password_confirmation" type="password" value={form.password_confirmation} onChange={e => setForm({ ...form, password_confirmation: e.target.value })} required minLength={8} autoComplete="new-password" />}<button type="submit" className="btn btn-green w-100 mt-2" disabled={busy}>{busy ? 'Patientez…' : register ? 'Créer mon compte' : 'Me connecter'}</button></form><p className="mt-4">{register ? 'Déjà inscrit ?' : 'Pas encore de compte ?'} <Link state={location.state} to={register ? '/login' : '/register'}>{register ? 'Se connecter' : 'Créer un compte'}</Link></p>{!register && <Link to="/mot-de-passe-oublie">Mot de passe oublié ?</Link>}</div></div>;
}
