import React from 'react';
import { Link } from 'react-router-dom';
import useResource from '../../hooks/useResource';
import { money } from '../../lib/format';
import { ErrorNotice, Loading, EmptyState } from '../../components/Feedback';
import ReservationTable from '../../components/ReservationTable';

export default function Dashboard() {
  const { data, loading, error, reload } = useResource('/admin/dashboard');
  if (loading) return <Loading />;
  return <><ErrorNotice error={error} retry={reload} />{data && <><div className="stats-grid"><div><span>Véhicules actifs</span><strong>{data.active_vehicles}<small> / {data.vehicles}</small></strong></div><div><span>Demandes en attente</span><strong>{data.pending}</strong></div><div><span>Valeur confirmée / terminée</span><strong>{money(data.confirmed_value)}</strong></div><div><span>Messages non lus</span><strong>{data.unread_messages}</strong></div></div><div className="admin-section-heading"><h2>Dernières réservations</h2><Link to="/admin/reservations">Tout voir →</Link></div><div className="surface">{data.recent_reservations.length ? <ReservationTable reservations={data.recent_reservations} /> : <EmptyState title="Aucune réservation pour le moment."><p>Les demandes de vos clients apparaîtront ici.</p></EmptyState>}</div><p className="small text-muted mt-3">{data.reservations} réservation(s) au total · {data.customers} client(s). La valeur affichée correspond aux réservations confirmées et terminées, et ne représente pas un paiement encaissé.</p></>}</>;
}
