import React, { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import useResource from '../hooks/useResource';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';
import { money, localDate, daysBetween } from '../lib/format';
import Field from '../components/Field';
import Availability from '../components/Availability';
import useAvailability from '../hooks/useAvailability';
import { ErrorNotice, Loading } from '../components/Feedback';

export default function Booking() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const resource = useResource(`/vehicles/${id}`);
  const [form, setForm] = useState({ starts_at: params.get('starts_at') || '', ends_at: params.get('ends_at') || '', pickup_location: params.get('pickup_location') || 'Marrakech — agence', return_location: params.get('return_location') || 'Marrakech — agence', driver_name: user.name, phone: '', driver_age: '' });
  const availability = useAvailability(id, form.starts_at, form.ends_at);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const change = e => setForm({ ...form, [e.target.name]: e.target.value });
  const days = form.starts_at && form.ends_at && new Date(form.ends_at) > new Date(form.starts_at) ? daysBetween(form.starts_at, form.ends_at) : 0;
  const submit = async e => {
    e.preventDefault(); setBusy(true); setError(null);
    try {
      const reservation = await api('/reservations', { method: 'POST', body: { ...form, vehicle_id: Number(id), starts_at: new Date(form.starts_at).toISOString(), ends_at: new Date(form.ends_at).toISOString() } });
      navigate('/reservations', { state: { success: `Votre demande n°${reservation.id} a été enregistrée. Notre équipe va la confirmer.` } });
    } catch (e) { setError(e); } finally { setBusy(false); }
  };
  return <div className="container page-section"><Link className="back-link" to={`/voitures/${id}`}>← Détails du véhicule</Link><h1>Votre réservation</h1><ErrorNotice error={resource.error} retry={resource.reload} />{resource.loading ? <Loading /> : resource.data && <div className="booking-grid"><form className="surface form-panel" onSubmit={submit}><h2>Dates et conducteur</h2><ErrorNotice error={error} /><div className="form-grid"><Field label="Départ" name="starts_at" type="datetime-local" min={localDate()} value={form.starts_at} onChange={change} required /><Field label="Retour" name="ends_at" type="datetime-local" min={form.starts_at || localDate()} value={form.ends_at} onChange={change} required /><Field label="Lieu de départ" name="pickup_location" value={form.pickup_location} onChange={change} required maxLength={255} /><Field label="Lieu de retour" name="return_location" value={form.return_location} onChange={change} required maxLength={255} /><Field label="Nom complet du conducteur" name="driver_name" value={form.driver_name} onChange={change} autoComplete="name" required maxLength={255} /><Field label="Téléphone" name="phone" type="tel" value={form.phone} onChange={change} autoComplete="tel" required pattern={"[+0-9 \\(\\)\\-]{7,30}"} maxLength={30} /><Field label="Âge du conducteur" name="driver_age" type="number" min="21" max="100" value={form.driver_age} onChange={change} required /></div><p className="small text-muted">Votre demande sera examinée par notre équipe. Aucun paiement en ligne n’est demandé.</p><button className="btn btn-green" disabled={busy || !resource.data.status || !resource.data.quantity || !days || availability.loading || !!availability.error || availability.data?.available_quantity === 0}>{busy ? 'Enregistrement…' : 'Envoyer ma demande'}</button></form><aside className="surface booking-summary"><img src={resource.data.image_url} alt={resource.data.name} /><h2>{resource.data.name}</h2><Availability vehicle={availability.data || resource.data} loading={availability.loading} error={availability.error} retry={availability.reload} /><dl className="spec-list"><div><dt>Prix par jour</dt><dd>{money(resource.data.price)}</dd></div><div><dt>Durée</dt><dd>{days ? `${days} jour${days > 1 ? 's' : ''}` : 'Sélectionnez vos dates'}</dd></div><div className="summary-total"><dt>Total estimé</dt><dd>{money(days * Number(resource.data.price))}</dd></div></dl><p className="small">Chaque tranche de 24 h commencée compte pour un jour. Le prix définitif est calculé et enregistré par le serveur.</p>{!resource.data.status && <div className="alert alert-warning">Ce véhicule est indisponible.</div>}</aside></div>}</div>;
}
