import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import useResource from '../hooks/useResource';
import { queryString } from '../api/client';
import { localDate } from '../lib/format';
import VehicleCard from '../components/VehicleCard';
import Field from '../components/Field';
import { ErrorNotice, Loading, EmptyState } from '../components/Feedback';

const defaults = { search: '', brand: '', gear: '', max_price: '', sort: 'name', starts_at: '', ends_at: '' };
export default function Vehicles() {
  const [params, setParams] = useSearchParams();
  const [filters, setFilters] = useState({ ...defaults, ...Object.fromEntries(params) });
  useEffect(() => { setFilters({ ...defaults, ...Object.fromEntries(params) }); }, [params]);
  const requestParams = new URLSearchParams(params);
  ['starts_at', 'ends_at'].forEach(key => {
    const value = requestParams.get(key);
    if (value && !Number.isNaN(new Date(value).getTime())) requestParams.set(key, new Date(value).toISOString());
  });
  const { data: vehicles, loading, error, reload } = useResource(`/vehicles?${requestParams}`);
  const { data: allVehicles } = useResource('/vehicles');
  const brands = [...new Set(allVehicles?.map(v => v.brand) || [])].sort();
  const change = e => setFilters({ ...filters, [e.target.name]: e.target.value });
  const search = e => { e.preventDefault(); setParams(queryString(filters)); };
  const reset = () => { setFilters(defaults); setParams({}); };
  const dates = queryString({ starts_at: params.get('starts_at'), ends_at: params.get('ends_at'), pickup_location: params.get('pickup_location'), return_location: params.get('return_location') });
  return <div className="container page-section">
    <div className="page-heading"><h1>Nos voitures</h1><p>Une voiture pour la ville, une escapade ou un séjour en famille.</p></div>
    <form className="filter-panel" onSubmit={search}>
      <Field label="Rechercher un modèle" name="search" value={filters.search} onChange={change} placeholder="Clio, Duster…" />
      <Field label="Marque" name="brand"><select id="brand" name="brand" className="form-select" value={filters.brand} onChange={change}><option value="">Toutes</option>{brands.map(b => <option key={b}>{b}</option>)}</select></Field>
      <Field label="Boîte de vitesses" name="gear"><select className="form-select" id="gear" name="gear" value={filters.gear} onChange={change}><option value="">Toutes</option><option value="manual">Manuelle</option><option value="auto">Automatique</option></select></Field>
      <Field label="Budget / jour (MAD)" name="max_price" type="number" min="1" value={filters.max_price} onChange={change} placeholder="Sans limite" />
      <Field label="Départ" name="starts_at" type="datetime-local" min={localDate()} value={filters.starts_at} onChange={change} required={!!filters.ends_at} />
      <Field label="Retour" name="ends_at" type="datetime-local" min={filters.starts_at || localDate()} value={filters.ends_at} onChange={change} required={!!filters.starts_at} />
      <Field label="Trier par" name="sort"><select className="form-select" id="sort" name="sort" value={filters.sort} onChange={change}><option value="name">Nom</option><option value="price_asc">Prix croissant</option><option value="price_desc">Prix décroissant</option></select></Field>
      <div className="filter-actions"><button className="btn btn-green" type="submit">Filtrer</button><button className="btn btn-link" type="button" onClick={reset}>Réinitialiser</button></div>
    </form>
    <ErrorNotice error={error} retry={reload} />
    {loading ? <Loading label="Recherche des voitures…" /> : vehicles?.length ? <><p className="result-count">{vehicles.length} voiture{vehicles.length > 1 ? 's' : ''} {params.get('starts_at') ? 'avec disponibilité vérifiée pour ces dates' : 'dans notre flotte'}</p><div className="vehicle-grid">{vehicles.map(v => <VehicleCard vehicle={v} dates={dates ? `?${dates}` : ''} key={v.id} />)}</div></> : !error && <EmptyState title="Aucune voiture ne correspond à votre recherche."><p>Essayez d’autres dates ou des filtres plus larges.</p><button className="btn btn-green" onClick={reset}>Voir toutes les voitures</button></EmptyState>}
  </div>;
}
