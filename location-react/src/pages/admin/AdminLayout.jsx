import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';

export default function AdminLayout() {
  return <div className="admin-area"><div className="container"><div className="admin-heading"><div><span className="vehicle-brand">Car Dealer · Gestion</span><h1>Administration</h1></div><p>Votre flotte, vos réservations et vos clients.</p></div><nav className="admin-tabs" aria-label="Administration"><NavLink to="/admin" end>Vue d’ensemble</NavLink><NavLink to="/admin/voitures">Véhicules</NavLink><NavLink to="/admin/reservations">Réservations</NavLink><NavLink to="/admin/clients">Clients</NavLink><NavLink to="/admin/messages">Messages</NavLink></nav><Outlet /></div></div>;
}
