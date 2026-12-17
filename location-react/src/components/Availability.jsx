import React from 'react';
import { ErrorNotice } from './Feedback';

export default function Availability({ vehicle, loading = false, error, retry }) {
  if (error) return <ErrorNotice error={error} retry={retry} />;
  if (loading) return <p role="status" className="small text-muted">Vérification des disponibilités…</p>;
  if (!vehicle) return null;
  const available = vehicle.available_quantity;
  if (!vehicle.status || vehicle.quantity === 0 || available === 0) return <p className="status status-cancelled">Indisponible{available === 0 ? ' pour ces dates' : ''} · 0 disponible</p>;
  if (available == null) return <p className="small text-muted">{vehicle.quantity} véhicule{vehicle.quantity > 1 ? 's' : ''} dans la flotte · Choisissez vos dates pour vérifier la disponibilité.</p>;
  return <p className="status status-confirmed">{available} disponible{available > 1 ? 's' : ''} sur {vehicle.quantity} pour ces dates</p>;
}
