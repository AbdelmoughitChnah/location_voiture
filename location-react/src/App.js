import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Vehicles from './pages/Vehicles';
import VehicleDetail from './pages/VehicleDetail';
import Booking from './pages/Booking';
import Reservations from './pages/Reservations';
import Auth from './pages/Auth';
import Contact from './pages/Contact';
import About from './pages/About';
import NotFound from './pages/NotFound';
import PasswordReset from './pages/PasswordReset';
import AdminLayout from './pages/admin/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import AdminVehicles from './pages/admin/AdminVehicles';
import AdminReservations from './pages/admin/AdminReservations';
import AdminCustomers from './pages/admin/AdminCustomers';
import AdminMessages from './pages/admin/AdminMessages';
import './styles/app.css';

export default function App() {
  return <AuthProvider><BrowserRouter><Routes><Route element={<Layout />}>
    <Route index element={<Home />} />
    <Route path="Nosvoitures" element={<Vehicles />} />
    <Route path="voitures/:id" element={<VehicleDetail />} />
    <Route path="contact" element={<Contact />} />
    <Route path="aboutUs" element={<About />} />
    <Route path="login" element={<Auth key="login" mode="login" />} />
    <Route path="register" element={<Auth key="register" mode="register" />} />
    <Route path="mot-de-passe-oublie" element={<PasswordReset />} />
    <Route path="reinitialiser/:token" element={<PasswordReset reset />} />
    <Route element={<ProtectedRoute />}>
      <Route path="reserver/:id" element={<Booking />} />
      <Route path="reservations" element={<Reservations />} />
    </Route>
    <Route element={<ProtectedRoute admin />}>
      <Route path="admin" element={<AdminLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="voitures" element={<AdminVehicles />} />
        <Route path="reservations" element={<AdminReservations />} />
        <Route path="clients" element={<AdminCustomers />} />
        <Route path="messages" element={<AdminMessages />} />
      </Route>
      <Route path="addvoiteur" element={<Navigate to="/admin/voitures" replace />} />
    </Route>
    <Route path="*" element={<NotFound />} />
  </Route></Routes></BrowserRouter></AuthProvider>;
}
