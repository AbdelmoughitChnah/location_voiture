import React from 'react';

export function ErrorNotice({ error, retry }) {
  if (!error) return null;
  const messages = Object.values(error.fields || {}).flat();
  return <div className="alert alert-danger" role="alert">
    <strong>{messages.length ? 'Vérifiez les informations saisies.' : error.message}</strong>
    {messages.length > 0 && <ul className="mb-0 mt-2">{messages.map((m, i) => <li key={i}>{m}</li>)}</ul>}
    {retry && <button type="button" className="btn btn-sm btn-outline-dark ms-3" onClick={retry}>Réessayer</button>}
  </div>;
}
export function Loading({ label = 'Chargement…' }) {
  return <div className="loading-state" role="status"><div className="loading-line" /><div className="loading-line short" /><span>{label}</span></div>;
}
export function EmptyState({ title, children }) {
  return <div className="empty-state"><h3>{title}</h3>{children}</div>;
}
