import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import Auth from '../pages/Auth';
import Contact from '../pages/Contact';
import ProtectedRoute from '../components/ProtectedRoute';

const response = (data, status = 200) => Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(data) });
beforeEach(() => { localStorage.clear(); global.fetch = jest.fn(); });
afterEach(() => { jest.restoreAllMocks(); });

function authPage() {
  return render(<AuthProvider><MemoryRouter initialEntries={['/login']}><Routes><Route path="/login" element={<Auth mode="login" />} /><Route path="/reservations" element={<h1>Mes réservations de test</h1>} /></Routes></MemoryRouter></AuthProvider>);
}

test('invalid login shows the server error without logging the customer in', async () => {
  fetch.mockImplementation(() => response({ message: 'Adresse e-mail ou mot de passe incorrect.' }, 401));
  authPage();
  fireEvent.change(screen.getByLabelText('Adresse e-mail'), { target: { value: 'salma@example.test' } });
  fireEvent.change(screen.getByLabelText('Mot de passe'), { target: { value: 'wrong-password' } });
  fireEvent.submit(screen.getByRole('button', { name: 'Me connecter' }).closest('form'));
  expect(await screen.findByRole('alert')).toHaveTextContent('mot de passe incorrect');
  expect(localStorage.getItem('car-dealer-token')).toBeNull();
  expect(screen.getByRole('button', { name: 'Me connecter' })).toBeEnabled();
});

test('successful login saves the issued token and opens customer bookings', async () => {
  fetch.mockImplementation(() => response({ token: 'issued-token', user: { id: 1, name: 'Salma', is_admin: false } }));
  authPage();
  fireEvent.change(screen.getByLabelText('Adresse e-mail'), { target: { value: 'salma@example.test' } });
  fireEvent.change(screen.getByLabelText('Mot de passe'), { target: { value: 'correct-password' } });
  fireEvent.submit(screen.getByRole('button', { name: 'Me connecter' }).closest('form'));
  expect(await screen.findByRole('heading', { name: 'Mes réservations de test' })).toBeInTheDocument();
  expect(localStorage.getItem('car-dealer-token')).toBe('issued-token');
});

test('expired sessions lose their token and return to login', async () => {
  localStorage.setItem('car-dealer-token', 'expired-token');
  fetch.mockImplementation(() => response({ message: 'Unauthenticated.' }, 401));
  render(<AuthProvider><MemoryRouter initialEntries={['/reservations']}><Routes><Route element={<ProtectedRoute />}><Route path="/reservations" element={<h1>Private bookings</h1>} /></Route><Route path="/login" element={<h1>Connexion de test</h1>} /></Routes></MemoryRouter></AuthProvider>);
  expect(await screen.findByRole('heading', { name: 'Connexion de test' })).toBeInTheDocument();
  expect(localStorage.getItem('car-dealer-token')).toBeNull();
});

test('a customer cannot render an admin page even with a valid session', async () => {
  localStorage.setItem('car-dealer-token', 'customer-token');
  fetch.mockImplementation(() => response({ id: 1, name: 'Salma', is_admin: false }));
  render(<AuthProvider><MemoryRouter initialEntries={['/admin']}><Routes><Route element={<ProtectedRoute admin />}><Route path="/admin" element={<h1>Private admin</h1>} /></Route><Route path="/reservations" element={<h1>Customer bookings</h1>} /></Routes></MemoryRouter></AuthProvider>);
  expect(await screen.findByRole('heading', { name: 'Customer bookings' })).toBeInTheDocument();
  expect(screen.queryByText('Private admin')).not.toBeInTheDocument();
});

test('contact messages keep their contents on failure and can be retried', async () => {
  fetch.mockImplementationOnce(() => response({ message: 'Service temporairement indisponible.' }, 503))
    .mockImplementationOnce(() => response({ message: 'Saved' }, 201));
  render(<AuthProvider><Contact /></AuthProvider>);
  fireEvent.change(screen.getByLabelText('Nom complet'), { target: { value: 'Salma El Amrani' } });
  fireEvent.change(screen.getByLabelText('Adresse e-mail'), { target: { value: 'salma@example.test' } });
  fireEvent.change(screen.getByLabelText('Objet'), { target: { value: 'Ma réservation' } });
  fireEvent.change(screen.getByLabelText('Votre message'), { target: { value: 'Je souhaite préparer mon départ en agence.' } });
  fireEvent.submit(screen.getByRole('button', { name: 'Envoyer mon message' }).closest('form'));
  expect(await screen.findByRole('alert')).toHaveTextContent('indisponible');
  expect(screen.getByLabelText('Votre message')).toHaveValue('Je souhaite préparer mon départ en agence.');
  fireEvent.submit(screen.getByRole('button', { name: 'Envoyer mon message' }).closest('form'));
  expect(await screen.findByRole('status')).toHaveTextContent('Votre message a été transmis');
  await waitFor(() => expect(screen.getByLabelText('Votre message')).toHaveValue(''));
});
