import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaCar, FaRegCalendarCheck, FaHeadset } from 'react-icons/fa';
import useResource from '../hooks/useResource';
import { queryString } from '../api/client';
import { localDate } from '../lib/format';
import VehicleCard from '../components/VehicleCard';
import Field from '../components/Field';
import { ErrorNotice, Loading } from '../components/Feedback';
import agency from '../assets/images/stylish-elegant-woman-car-salon_1157-20980.jpg';

export default function Home() {
  const { data: vehicles, loading, error, reload } = useResource('/vehicles?sort=price_asc');
  const [search, setSearch] = useState({ vehicle: '', pickup_location: 'Marrakech — agence', return_location: 'Marrakech — agence', starts_at: '', ends_at: '' });
  const navigate = useNavigate();
  const change = e => setSearch({ ...search, [e.target.name]: e.target.value });
  const submit = e => {
    e.preventDefault();
    const params = queryString({ ...search, vehicle: undefined });
    navigate(search.vehicle ? `/reserver/${search.vehicle}?${params}` : `/Nosvoitures?${params}`);
  };
  return <>
    <section className="rental-hero"><div className="container hero-container"><form className="hero-search" onSubmit={submit}>
      <h1>Votre prochaine route commence ici.</h1><p>Choisissez votre voiture et vos dates de location.</p>
      <Field label="Votre voiture" name="vehicle"><select id="vehicle" name="vehicle" className="form-select" value={search.vehicle} onChange={change}><option value="">Toutes nos voitures</option>{vehicles?.map(v => <option value={v.id} key={v.id} disabled={!v.quantity}>{v.name}{!v.quantity ? ' — indisponible' : ''}</option>)}</select></Field>
      <Field label="Lieu de départ" name="pickup_location" value={search.pickup_location} onChange={change} required maxLength={255} />
      <Field label="Lieu de retour" name="return_location" value={search.return_location} onChange={change} required maxLength={255} />
      <Field label="Départ" name="starts_at" type="datetime-local" min={localDate()} value={search.starts_at} onChange={change} required />
      <Field label="Retour" name="ends_at" type="datetime-local" min={search.starts_at || localDate()} value={search.ends_at} onChange={change} required />
      <button className="btn btn-green w-100" type="submit">Continuer la réservation</button>
    </form></div></section>
    <section className="container page-section"><div className="benefits-grid"><div><FaCar /><h2>Un véhicule pour chaque trajet</h2><p>Citadines, berlines et SUV : choisissez selon vos besoins.</p></div><div><FaRegCalendarCheck /><h2>Des dates, un prix clair</h2><p>Le montant de votre location est calculé avant votre demande.</p></div><div><FaHeadset /><h2>Une équipe à Marrakech</h2><p>Votre réservation est suivie par notre équipe, du départ au retour.</p></div></div></section>
    <section className="deals-banner"><div className="container"><h2>Prenez la route, à votre rythme.</h2><p>Découvrez nos voitures et trouvez celle qui vous accompagne au Maroc.</p><Link className="btn btn-dark" to="/Nosvoitures">Voir toutes les voitures</Link></div></section>
    <section className="container page-section"><h2 className="section-title">Nos meilleures offres</h2><ErrorNotice error={error} retry={reload} />{loading ? <Loading /> : <div className="vehicle-grid">{vehicles?.slice(0, 6).map(v => <VehicleCard key={v.id} vehicle={v} />)}</div>}</section>
    <section className="container page-section agency-section"><img src={agency} alt="Une cliente choisit sa voiture en agence" loading="lazy" /><div><h2>Louez la voiture qui vous ressemble.</h2><p>Préparez votre séjour avec une location simple : sélectionnez votre véhicule, indiquez vos dates et retrouvez la confirmation dans votre espace personnel.</p><Link to="/Nosvoitures" className="btn btn-green">Choisir ma voiture</Link></div></section>
  </>;
}
