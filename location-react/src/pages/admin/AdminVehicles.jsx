import React, { useRef, useState } from 'react';
import useResource from '../../hooks/useResource';
import { api, queryString } from '../../api/client';
import { money, gearLabel } from '../../lib/format';
import Field from '../../components/Field';
import { ErrorNotice, Loading, EmptyState } from '../../components/Feedback';

const initial = { name: '', brand: '', desc: '', seats: 5, gear: 'manual', engine: 'diesel', road: 'oui', price: '', status: true, quantity: 1 };
export default function AdminVehicles() {
  const [dates, setDates] = useState({ starts_at: '', ends_at: '' });
  const validDates = dates.starts_at && dates.ends_at && new Date(dates.ends_at) > new Date(dates.starts_at);
  const dateQuery = validDates ? queryString({ starts_at: new Date(dates.starts_at).toISOString(), ends_at: new Date(dates.ends_at).toISOString() }) : '';
  const { data, loading, error, reload } = useResource(`/admin/vehicles?${dateQuery}`);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(initial);
  const [image, setImage] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [search, setSearch] = useState('');
  const panel = useRef(null);
  const open = vehicle => {
    setEditing(vehicle || {}); setForm(vehicle ? { ...vehicle } : initial); setImage(null); setActionError(null); setSuccess(''); setDeleting(null);
    requestAnimationFrame(() => panel.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };
  const change = e => setForm({ ...form, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const submit = async e => {
    e.preventDefault(); setBusy(true); setActionError(null);
    const body = new FormData();
    Object.keys(initial).forEach(key => body.append(key, key === 'status' ? (form.status ? '1' : '0') : form[key]));
    if (image) body.append('img', image);
    try { await api(`/admin/vehicles${editing.id ? `/${editing.id}` : ''}`, { method: 'POST', body }); setEditing(null); setSuccess(editing.id ? 'Le véhicule a été mis à jour.' : 'Le véhicule a été ajouté.'); reload(); }
    catch (e) { setActionError(e); } finally { setBusy(false); }
  };
  const remove = async () => {
    setBusy(true); setActionError(null);
    try { await api(`/admin/vehicles/${deleting.id}`, { method: 'DELETE' }); setDeleting(null); setSuccess('Le véhicule a été supprimé.'); reload(); }
    catch (e) { setActionError(e); } finally { setBusy(false); }
  };
  const vehicles = data?.filter(v => `${v.name} ${v.brand}`.toLowerCase().includes(search.toLowerCase()));
  return <>
    <div className="admin-section-heading"><h2>Gestion des véhicules</h2><button className="btn btn-outline-dark" onClick={reload}>Actualiser</button><button className="btn btn-green" disabled={busy} onClick={() => open(null)}>Ajouter un véhicule</button></div>
    <ErrorNotice error={error || actionError} retry={error ? reload : undefined} />{success && <div role="status" className="alert alert-success">{success}</div>}
    {editing && <section className="surface form-panel vehicle-editor" ref={panel}><h3>{editing.id ? `Modifier ${editing.name}` : 'Nouveau véhicule'}</h3><form onSubmit={submit}><div className="form-grid"><Field label="Nom du modèle" name="name" value={form.name} onChange={change} required maxLength={255} /><Field label="Marque" name="brand" value={form.brand} onChange={change} required maxLength={100} /><Field label="Prix par jour (MAD)" name="price" type="number" min="1" max="999999.99" step="0.01" value={form.price} onChange={change} required /><Field label="Nombre de véhicules de ce modèle" name="quantity" type="number" min="0" max="10000" value={form.quantity} onChange={change} required /><Field label="Nombre de places" name="seats" type="number" min="1" max="9" value={form.seats} onChange={change} required /><Field label="Boîte de vitesses" name="gear"><select className="form-select" id="gear" name="gear" value={form.gear} onChange={change}><option value="manual">Manuelle</option><option value="auto">Automatique</option></select></Field><Field label="Carburant" name="engine"><select className="form-select" id="engine" name="engine" value={form.engine} onChange={change}><option value="diesel">Diesel</option><option value="petrol">Essence</option><option value="hybrid">Hybride</option><option value="electric">Électrique</option></select></Field><Field label="Climatisation" name="road"><select className="form-select" id="road" name="road" value={form.road} onChange={change}><option value="oui">Oui</option><option value="non">Non</option></select></Field><Field label={editing.id ? 'Nouvelle photo (facultatif)' : 'Photo du véhicule'} name="img" type="file" accept="image/jpeg,image/png,image/webp" required={!editing.id} key={editing.id || 'new'} onChange={e => setImage(e.target.files[0] || null)} /></div><Field label="Description" name="desc"><textarea id="desc" name="desc" className="form-control" rows="3" maxLength={255} value={form.desc} required onChange={change} /></Field><label className="form-check mb-4"><input className="form-check-input" type="checkbox" name="status" checked={!!form.status} onChange={change} /> Véhicule actif et proposé à la location</label><p className="small text-muted">Photos JPG, PNG ou WebP, 5 Mo maximum. Désactiver un véhicule conserve ses réservations existantes.</p><div className="d-flex gap-2"><button className="btn btn-green" disabled={busy}>{busy ? 'Enregistrement…' : 'Enregistrer le véhicule'}</button><button type="button" className="btn btn-outline-dark" disabled={busy} onClick={() => setEditing(null)}>Fermer</button></div></form></section>}
    {deleting && <div className="surface confirmation-panel"><p>Supprimer {deleting.name} ? Cette action est disponible uniquement pour les véhicules sans réservation.</p><button className="btn btn-danger" disabled={busy} onClick={remove}>Confirmer la suppression</button><button className="btn btn-outline-dark" disabled={busy} onClick={() => setDeleting(null)}>Conserver</button></div>}
    <div className="form-grid"><Field label="Disponibilité : départ" name="availability_start" type="datetime-local" value={dates.starts_at} onChange={e => setDates({ ...dates, starts_at: e.target.value })} /><Field label="Disponibilité : retour" name="availability_end" type="datetime-local" value={dates.ends_at} onChange={e => setDates({ ...dates, ends_at: e.target.value })} /></div>{dates.starts_at && dates.ends_at && !validDates && <div role="alert" className="alert alert-danger">Le retour doit être après le départ.</div>}<p className="small text-muted">Le stock reste fixe. Les réservations en attente ou confirmées réduisent la disponibilité uniquement sur les dates concernées.</p>
    <input className="form-control admin-search" value={search} onChange={e => setSearch(e.target.value)} aria-label="Rechercher un véhicule" placeholder="Rechercher un modèle ou une marque…" />
    {loading ? <Loading /> : vehicles?.length ? <div className="surface table-responsive"><table className="table admin-table"><thead><tr><th>Véhicule</th><th>Caractéristiques</th><th>Prix / jour</th><th>Stock / disponibilité</th><th>Actions</th></tr></thead><tbody>{vehicles.map(v => <tr key={v.id}><td><div className="table-vehicle"><img src={v.image_url} alt="" /><div><strong>{v.name}</strong><small>{v.brand}</small></div></div></td><td>{gearLabel(v.gear)}<small>{v.seats} places</small></td><td className="text-nowrap">{money(v.price)}</td><td><strong>{v.quantity} véhicule{v.quantity > 1 ? 's' : ''}</strong>{v.available_quantity != null && <small>{v.available_quantity} disponible(s) pour ces dates</small>}<span className={`status ${v.status ? 'status-confirmed' : 'status-cancelled'}`}>{v.status ? 'Actif' : 'Désactivé'}</span></td><td><div className="table-actions"><button className="btn btn-sm btn-outline-dark" disabled={busy} onClick={() => open(v)}>Modifier</button><button className="btn btn-sm btn-outline-danger" disabled={busy} onClick={() => { setDeleting(v); setActionError(null); setSuccess(''); }}>Supprimer</button></div></td></tr>)}</tbody></table></div> : !error && <EmptyState title="Aucun véhicule dans cette liste." />}
  </>;
}
