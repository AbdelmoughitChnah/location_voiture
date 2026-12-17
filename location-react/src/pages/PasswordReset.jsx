import React, { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import Field from '../components/Field';
import { ErrorNotice } from '../components/Feedback';

export default function PasswordReset({ reset = false }) {
  const { token } = useParams();
  const [params] = useSearchParams();
  const [form, setForm] = useState({ email: params.get('email') || '', password: '', password_confirmation: '' });
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);
  const change = e => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async e => {
    e.preventDefault(); setError(null); setBusy(true);
    try { const result = await api(reset ? '/reset-password' : '/forgot-password', { method: 'POST', body: { ...form, token } }); setSuccess(result.message); }
    catch (e) { setError(e); } finally { setBusy(false); }
  };
  return <div className="auth-page"><div className="surface auth-panel"><h1>{reset ? 'Un nouveau mot de passe.' : 'Mot de passe oublié ?'}</h1><p>{reset ? 'Choisissez un mot de passe de 8 caractères minimum.' : 'Indiquez votre adresse e-mail pour recevoir un lien de réinitialisation.'}</p><ErrorNotice error={error} />{success ? <div className="alert alert-success" role="status">{success}</div> : <form onSubmit={submit}><Field label="Adresse e-mail" name="email" type="email" autoComplete="email" value={form.email} onChange={change} required />{reset && <><Field label="Nouveau mot de passe" name="password" type="password" autoComplete="new-password" minLength={8} value={form.password} onChange={change} required /><Field label="Confirmer le mot de passe" name="password_confirmation" type="password" autoComplete="new-password" minLength={8} value={form.password_confirmation} onChange={change} required /></>}<button className="btn btn-green w-100" disabled={busy}>{busy ? 'Patientez…' : reset ? 'Enregistrer le mot de passe' : 'Recevoir le lien'}</button></form>}<Link className="d-inline-block mt-3" to="/login">Retour à la connexion</Link></div></div>;
}
