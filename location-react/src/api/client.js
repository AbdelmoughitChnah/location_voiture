const TOKEN_KEY = 'car-dealer-token';
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = token => token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY);

export async function api(path, options = {}) {
  const token = getToken();
  const headers = { Accept: 'application/json', ...options.headers };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (options.body && !(options.body instanceof FormData)) headers['Content-Type'] = 'application/json';
  let response;
  try {
    response = await fetch(`/api${path}`, {
      ...options, headers,
      body: options.body instanceof FormData ? options.body : options.body ? JSON.stringify(options.body) : undefined,
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error('Connexion impossible. Vérifiez que le serveur est disponible et réessayez.');
  }
  const data = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 && token && path !== '/login') window.dispatchEvent(new Event('auth-expired'));
    const error = new Error(data?.message || (response.status === 403 ? 'Vous ne pouvez pas effectuer cette action.' : 'La demande a échoué. Réessayez.'));
    error.fields = data?.errors || {};
    error.status = response.status;
    throw error;
  }
  return data;
}

export function queryString(values) {
  const query = new URLSearchParams();
  Object.entries(values).forEach(([key, value]) => { if (value !== '' && value != null) query.set(key, value); });
  return query.toString();
}
