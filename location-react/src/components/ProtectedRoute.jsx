import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loading, ErrorNotice } from './Feedback';

export default function ProtectedRoute({ admin = false }) {
  const { user, loading, error, refresh } = useAuth();
  const location = useLocation();
  if (loading) return <div className="container page-section"><Loading /></div>;
  if (error) return <div className="container page-section"><ErrorNotice error={error} retry={refresh} /></div>;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />;
  if (admin && !user.is_admin) return <Navigate to="/reservations" replace />;
  return <Outlet />;
}
