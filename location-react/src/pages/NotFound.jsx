import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return <div className="container page-section empty-state"><span className="vehicle-brand">404</span><h1>Cette route ne mène à aucune page.</h1><p>Retrouvez notre flotte ou revenez à l’accueil.</p><Link className="btn btn-green" to="/Nosvoitures">Voir les voitures</Link></div>;
}
