import React, { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import useResource from '../hooks/useResource';
import useAvailability from '../hooks/useAvailability';
import { queryString } from '../api/client';
import { money, gearLabel, fuelLabel, localDate } from '../lib/format';
import { ErrorNotice, Loading } from '../components/Feedback';
import Field from '../components/Field';
import Availability from '../components/Availability';

export default function VehicleDetail() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const [dates, setDates] = useState({ starts_at: params.get('starts_at') || '', ends_at: params.get('ends_at') || '' });
  const { data: vehicle, loading, error, reload } = useResource(`/vehicles/${id}`);
  const availability = useAvailability(id, dates.starts_at, dates.ends_at);
  const change = e => setDates({ ...dates, [e.target.name]: e.target.value });
  const bookingParams = queryString({ ...Object.fromEntries(params), ...dates });
  const invalidDates = dates.starts_at && dates.ends_at && new Date(dates.ends_at) <= new Date(dates.starts_at);
  const unavailable = !vehicle?.status || !vehicle?.quantity || availability.data?.available_quantity === 0;
  return <div className="container page-section"><Link className="back-link" to="/Nosvoitures">← Toutes les voitures</Link><ErrorNotice error={error} retry={reload} />{loading ? <Loading /> : vehicle && <div className="detail-grid"><div className="detail-image"><img src={vehicle.image_url} alt={vehicle.name} /></div><div><span className="vehicle-brand">{vehicle.brand}</span><h1>{vehicle.name}</h1><p>{vehicle.desc}</p><dl className="spec-list"><div><dt>Boîte de vitesses</dt><dd>{gearLabel(vehicle.gear)}</dd></div><div><dt>Carburant</dt><dd>{fuelLabel(vehicle.engine)}</dd></div><div><dt>Places</dt><dd>{vehicle.seats}</dd></div><div><dt>Climatisation</dt><dd>{vehicle.road === 'oui' ? 'Oui' : 'Non'}</dd></div></dl><p className="detail-price">{money(vehicle.price)} <small>/ jour</small></p><div className="form-grid"><Field label="Départ" name="starts_at" type="datetime-local" min={localDate()} value={dates.starts_at} onChange={change} /><Field label="Retour" name="ends_at" type="datetime-local" min={dates.starts_at || localDate()} value={dates.ends_at} onChange={change} /></div>{invalidDates && <p role="alert" className="alert alert-danger">Le retour doit être après le départ.</p>}<Availability vehicle={availability.data || vehicle} loading={availability.loading} error={availability.error} retry={availability.reload} />{invalidDates || unavailable || availability.loading || availability.error ? <span className="btn btn-secondary disabled" aria-disabled="true">{unavailable ? 'Indisponible' : 'Vérification des dates'}</span> : <Link className="btn btn-green btn-lg" to={`/reserver/${id}?${bookingParams}`}>Réserver cette voiture</Link>}<p className="small text-muted mt-3">21 ans minimum · Chaque tranche de 24 h commencée est facturée · Paiement en agence</p></div></div>}</div>;
}
