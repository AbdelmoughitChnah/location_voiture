import React, { useState } from 'react';
import useResource from '../../hooks/useResource';
import { ErrorNotice, Loading, EmptyState } from '../../components/Feedback';

export default function AdminCustomers() {
  const { data, error, loading, reload } = useResource('/admin/customers');
  const [search, setSearch] = useState('');
  const customers = data?.filter(c => `${c.name} ${c.email}`.toLowerCase().includes(search.toLowerCase()));
  return <><div className="admin-section-heading"><h2>Clients</h2><input className="form-control compact-select" aria-label="Rechercher un client" placeholder="Nom ou adresse e-mail" value={search} onChange={e => setSearch(e.target.value)} /></div><ErrorNotice error={error} retry={reload} />{loading ? <Loading /> : customers?.length ? <div className="surface table-responsive"><table className="table admin-table"><thead><tr><th>Nom</th><th>Adresse e-mail</th><th>Réservations</th></tr></thead><tbody>{customers.map(c => <tr key={c.id}><td>{c.name}</td><td><a href={`mailto:${c.email}`}>{c.email}</a></td><td>{c.reservations_count}</td></tr>)}</tbody></table></div> : !error && <EmptyState title="Aucun client dans cette liste." />}</>;
}
