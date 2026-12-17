import React, { useState } from 'react';
import useResource from '../../hooks/useResource';
import { api } from '../../api/client';
import { dateTime } from '../../lib/format';
import { ErrorNotice, Loading, EmptyState } from '../../components/Feedback';

export default function AdminMessages() {
  const { data, loading, error, reload } = useResource('/admin/messages');
  const [actionError, setActionError] = useState(null);
  const [busy, setBusy] = useState(null);
  const [unread, setUnread] = useState(false);
  const toggle = async message => {
    setBusy(message.id); setActionError(null);
    try { await api(`/admin/messages/${message.id}`, { method: 'PATCH', body: { is_read: !message.is_read } }); reload(); }
    catch (e) { setActionError(e); } finally { setBusy(null); }
  };
  const messages = data?.filter(m => !unread || !m.is_read);
  return <><div className="admin-section-heading"><h2>Messages clients</h2><label className="form-check"><input type="checkbox" className="form-check-input" checked={unread} onChange={e => setUnread(e.target.checked)} /> Non lus uniquement</label></div><ErrorNotice error={error || actionError} retry={error ? reload : undefined} />{loading ? <Loading /> : messages?.length ? <div className="messages-list">{messages.map(m => <article key={m.id} className={`surface message-card ${!m.is_read ? 'unread' : ''}`}><div className="reservation-title"><h3>{m.subject}</h3><span className="small text-muted">{dateTime(m.created_at)}</span></div><p><strong>{m.name}</strong> · <a href={`mailto:${m.email}`}>{m.email}</a></p><p className="message-body">{m.message}</p><button className="btn btn-sm btn-outline-dark" disabled={busy === m.id} onClick={() => toggle(m)}>{m.is_read ? 'Marquer comme non lu' : 'Marquer comme lu'}</button><a className="btn btn-sm btn-green ms-2" href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`}>Répondre par e-mail</a></article>)}</div> : !error && <EmptyState title="Aucun message à afficher." />}</>;
}
