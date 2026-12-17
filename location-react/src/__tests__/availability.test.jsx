import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Availability from '../components/Availability';
import VehicleCard from '../components/VehicleCard';

const vehicle = { id: 1, name: 'Clio 5', brand: 'Renault', quantity: 5, status: true, price: 300, seats: 5, gear: 'auto', engine: 'diesel', road: 'oui', image_url: '/car.png' };

test('shows the remaining quantity for selected dates', () => {
  render(<Availability vehicle={{ ...vehicle, available_quantity: 3 }} />);
  expect(screen.getByText('3 disponibles sur 5 pour ces dates')).toBeInTheDocument();
});

test('does not promise date availability before dates are chosen', () => {
  render(<Availability vehicle={{ ...vehicle, available_quantity: null }} />);
  expect(screen.getByText(/Choisissez vos dates/)).toBeInTheDocument();
  expect(screen.queryByText(/5 disponibles/)).not.toBeInTheDocument();
});

test('sold-out models remain visible with booking disabled', () => {
  render(<MemoryRouter><VehicleCard vehicle={{ ...vehicle, available_quantity: 0 }} /></MemoryRouter>);
  expect(screen.getByRole('heading', { name: 'Clio 5' })).toBeInTheDocument();
  expect(screen.getByText(/0 disponible/)).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: 'Réserver' })).not.toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Détails' })).toBeInTheDocument();
});

test('zero fleet quantity cannot be booked even without a date search', () => {
  render(<MemoryRouter><VehicleCard vehicle={{ ...vehicle, quantity: 0, available_quantity: null }} /></MemoryRouter>);
  expect(screen.queryByRole('link', { name: 'Réserver' })).not.toBeInTheDocument();
});
