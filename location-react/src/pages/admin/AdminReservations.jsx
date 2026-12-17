import React, { useState } from 'react';
import useResource from '../../hooks/useResource';
import { api } from '../../api/client';
import { statusLabels } from '../../lib/format';
import { ErrorNotice, Loading, EmptyState } from '../../components/Feedback';
import ReservationTable from '../../components/ReservationTable';

export default function AdminReservations() {
  const [filter, setFilter] = useState('');
  const { data, loading, error, reload } = useResource(`/admin/reservations?status=${filter}`);
  const [pending, setPending] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState('');
  const apply = async () => {
    setBusy(true); setActionError(null);
    try { await api(`/admin/reservations/${pending.reservation.id}`, { method: 'PATCH', body: { status: pending.status } }); setSuccess(`Réservation n°${pending.reservation.id} : ${statusLabels[pending.status].toLowerCase()}.`); setPending(null); reload(); }
    catch (e) { setActionError(e); } finally { setBusy(false); }
  };
  return <><div className="admin-section-heading"><h2>Réservations</h2><select aria-label="Filtrer par statut" className="form-select compact-select" value={filter} onChange={e => setFilter(e.target.value)}><option value="">Tous les statuts</option>{Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div><ErrorNotice error={error || actionError} retry={error ? reload : undefined} />{success && <div role="status" className="alert alert-success">{success}</div>}{pending && <div className="surface confirmation-panel" role="region" aria-label="Confirmer le changement"><p>Passer la réservation n°{pending.reservation.id} de {pending.reservation.driver_name} au statut « {statusLabels[pending.status]} » ?</p><button className="btn btn-green" disabled={busy} onClick={apply}>{busy ? 'Enregistrement…' : 'Valider le changement'}</button><button className="btn btn-outline-dark" disabled={busy} onClick={() => setPending(null)}>Retour</button></div>}{loading ? <Loading /> : data?.length ? <div className="surface"><ReservationTable reservations={data} onAction={(reservation, status) => { setPending({ reservation, status }); setActionError(null); setSuccess(''); }} busy={busy} /></div> : !error && <EmptyState title="Aucune réservation dans cette liste." />}</>;
}
