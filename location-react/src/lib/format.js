export const money = value => new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD', maximumFractionDigits: 0 }).format(Number(value));
export const dateTime = value => new Intl.DateTimeFormat('fr-MA', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
export const localDate = (date = new Date()) => {
  const shifted = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return shifted.toISOString().slice(0, 16);
};
export const daysBetween = (start, end) => Math.max(1, Math.ceil((new Date(end) - new Date(start)) / 86400000));
export const gearLabel = value => value === 'auto' ? 'Automatique' : 'Manuelle';
export const fuelLabel = value => ({ diesel: 'Diesel', petrol: 'Essence', hybrid: 'Hybride', electric: 'Électrique' }[value] || value);
export const statusLabels = { pending: 'En attente', confirmed: 'Confirmée', cancelled: 'Annulée', completed: 'Terminée' };
