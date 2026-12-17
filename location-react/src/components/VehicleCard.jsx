import React from 'react';
import { Link } from 'react-router-dom';
import { FaCar, FaCogs, FaGasPump, FaUsers } from 'react-icons/fa';
import { money, gearLabel, fuelLabel } from '../lib/format';
import Availability from './Availability';

export default function VehicleCard({ vehicle, dates = '' }) {
  return <article className="vehicle-card">
    <Link className="vehicle-image" to={`/voitures/${vehicle.id}${dates}`}><img src={vehicle.image_url} alt={vehicle.name} loading="lazy" /></Link>
    <div className="vehicle-body"><span className="vehicle-brand">{vehicle.brand}</span><h3><Link to={`/voitures/${vehicle.id}${dates}`}>{vehicle.name}</Link></h3>
      <div className="vehicle-specs"><span><FaGasPump /> {fuelLabel(vehicle.engine)}</span><span><FaCogs /> {gearLabel(vehicle.gear)}</span><span><FaUsers /> {vehicle.seats} places</span><span><FaCar /> {vehicle.road === 'oui' ? 'Climatisation' : 'Sans climatisation'}</span></div>
      <div className="vehicle-price">{money(vehicle.price)} <small>/ jour</small></div>
      <Availability vehicle={vehicle} />
      <div className="vehicle-actions">{vehicle.available_quantity === 0 || !vehicle.quantity ? <span className="btn btn-secondary disabled" aria-disabled="true">Indisponible</span> : <Link className="btn btn-green" to={`/reserver/${vehicle.id}${dates}`}>Réserver</Link>}<Link className="btn btn-outline-dark" to={`/voitures/${vehicle.id}${dates}`}>Détails</Link></div>
    </div>
  </article>;
}
