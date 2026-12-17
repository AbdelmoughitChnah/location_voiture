import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Field from '../components/Field';
import { ErrorNotice } from '../components/Feedback';

export default function Contact() {
  const { user } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', subject: '', message: '' });
  const [error, setError] = useState(null);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (user) setForm(current => ({ ...current, name: current.name || user.name, email: current.email || user.email }));
  }, [user]);
  const change = e => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async e => {
    e.preventDefault(); setError(null); setSent(false); setBusy(true);
    try { await api('/contact', { method: 'POST', body: form }); setSent(true); setForm({ ...form, subject: '', message: '' }); }
    catch (e) { setError(e); } finally { setBusy(false); }
  };
  return <div className="container page-section"><div className="page-heading"><h1>Contactez notre équipe</h1><p>Une question sur une voiture ou votre prochaine location ? Écrivez-nous.</p></div><div className="contact-grid"><aside className="contact-info"><h2>Retrouvons-nous à Marrakech.</h2><p>Socoma 1 N47, Marrakech</p><a href="mailto:abdelchpro@gmail.com">abdelchpro@gmail.com</a><a href="https://www.google.com/maps/search/?api=1&query=Socoma+Marrakech" target="_blank" rel="noreferrer">Voir l’itinéraire →</a><p className="mt-4">Précisez votre numéro de réservation si votre message concerne une location en cours.</p></aside><form className="surface form-panel" onSubmit={submit}><ErrorNotice error={error} />{sent && <div role="status" className="alert alert-success">Votre message a été transmis à notre équipe.</div>}<div className="form-grid"><Field label="Nom complet" name="name" value={form.name} onChange={change} required autoComplete="name" maxLength={255} /><Field label="Adresse e-mail" name="email" type="email" value={form.email} onChange={change} required autoComplete="email" maxLength={255} /></div><Field label="Objet" name="subject" value={form.subject} onChange={change} required maxLength={255} /><Field label="Votre message" name="message"><textarea id="message" name="message" className="form-control" rows="6" value={form.message} onChange={change} required minLength={10} maxLength={5000} /></Field><button className="btn btn-green" disabled={busy}>{busy ? 'Envoi…' : 'Envoyer mon message'}</button></form></div></div>;
}
