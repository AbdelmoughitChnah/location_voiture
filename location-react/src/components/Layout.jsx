import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ErrorNotice } from './Feedback';
import logo from '../assets/images/automotive-car-showroom-dealer-logo-vector-31695244-removebg-preview.png';

export default function Layout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [location.pathname]);
  const signOut = async () => {
    setBusy(true); setError(null);
    try { await logout(); navigate('/login'); } catch (e) { setError(e); } finally { setBusy(false); }
  };
  return <>
    <a className="skip-link" href="#main">Aller au contenu</a>
    <header className="site-header"><nav className="container nav-shell" aria-label="Navigation principale">
      <Link to="/" className="brand"><img src={logo} alt="Car Dealer — accueil" /></Link>
      <button className="menu-toggle btn btn-outline-dark" aria-expanded={open} aria-controls="main-navigation" onClick={() => setOpen(!open)}>Menu</button>
      <div id="main-navigation" className={`main-navigation ${open ? 'is-open' : ''}`}>
        <NavLink to="/" end>Accueil</NavLink><NavLink to="/Nosvoitures">Nos voitures</NavLink><NavLink to="/contact">Contact</NavLink><NavLink to="/aboutUs">À propos</NavLink>
        {user ? <><NavLink to="/reservations">Mes réservations</NavLink>{user.is_admin && <NavLink to="/admin">Administration</NavLink>}<button className="btn btn-green nav-auth" disabled={busy} onClick={signOut}>{busy ? 'Déconnexion…' : 'Déconnexion'}</button></> : <><NavLink className="nav-auth" to="/login">Connexion</NavLink><NavLink className="btn btn-green nav-auth" to="/register">Inscription</NavLink></>}
      </div>
    </nav></header>
    {error && <div className="container mt-3"><ErrorNotice error={error} /></div>}
    <main id="main" tabIndex="-1"><Outlet /></main>
    <footer className="site-footer"><div className="container footer-grid"><div><img src={logo} alt="Car Dealer" className="footer-logo" /><p>Votre voiture pour découvrir Marrakech et prendre la route au Maroc.</p></div><div><h3>Votre location</h3><Link to="/Nosvoitures">Nos voitures</Link><Link to="/reservations">Mes réservations</Link><Link to="/aboutUs">Comment ça marche</Link></div><div><h3>Nous contacter</h3><p>Socoma 1 N47, Marrakech</p><a href="mailto:abdelchpro@gmail.com">abdelchpro@gmail.com</a><Link to="/contact">Écrire à notre équipe</Link></div></div><div className="container footer-bottom">© {new Date().getFullYear()} Car Dealer · Prix en MAD · Paiement en agence</div></footer>
  </>;
}
