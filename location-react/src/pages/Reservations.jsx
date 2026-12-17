import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import useResource from '../hooks/useResource';
import { api } from '../api/client';
import { money, dateTime, statusLabels } from '../lib/format';
import { ErrorNotice, EmptyState, Loading } from '../components/Feedback';

export default function Reservations() {
  const { data, loading, error, reload } = useResource('/reservations');
  const location = useLocation();
  const [actionError, setActionError] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);
  const cancel = async id => {
    setBusy(true); setActionError(null);
    try { await api(`/reservations/${id}/cancel`, { method: 'POST' }); setConfirm(null); reload(); }
    catch (e) { setActionError(e); } finally { setBusy(false); }
  };
  return <div className="container page-section"><div className="page-heading"><h1>Mes réservations</h1><p>Retrouvez vos demandes, leurs dates et leur confirmation.</p></div>{location.state?.success && <div role="status" className="alert alert-success">{location.state.success}</div>}<ErrorNotice error={actionError || error} retry={error ? reload : undefined} />{loading ? <Loading /> : data?.length ? <div className="reservation-list">{data.map(r => <article className="surface reservation-card" key={r.id}><img src={r.vehicle.image_url} alt={r.vehicle.name} /><div><div className="reservation-title"><h2>{r.vehicle.name}</h2><span className={`status status-${r.status}`}>{statusLabels[r.status]}</span></div><p className="small text-muted">Réservation n°{r.id}</p><p>{dateTime(r.starts_at)} → {dateTime(r.ends_at)}</p><p>{r.pickup_location} → {r.return_location}</p><p>{r.driver_name} · {r.phone}</p><strong>{money(r.total)} · {r.days} jour{r.days > 1 ? 's' : ''}</strong>{r.status === 'pending' && <p className="small mt-2">En attente de confirmation de l’agence.</p>}{['pending', 'confirmed'].includes(r.status) && new Date(r.starts_at) > new Date() && <div className="mt-3">{confirm === r.id ? <div className="confirm-inline"><span>Annuler cette réservation ?</span><button className="btn btn-danger btn-sm" disabled={busy} onClick={() => cancel(r.id)}>{busy ? 'Annulation…' : 'Confirmer l’annulation'}</button><button className="btn btn-outline-dark btn-sm" onClick={() => setConfirm(null)}>Conserver</button></div> : <button className="btn btn-outline-dark btn-sm" onClick={() => setConfirm(r.id)}>Annuler la réservation</button>}</div>}</div></article>)}</div> : !error && <EmptyState title="Votre prochaine escapade vous attend."><p>Vous n’avez pas encore de réservation.</p><Link to="/Nosvoitures" className="btn btn-green">Choisir une voiture</Link></EmptyState>}</div>;
}
