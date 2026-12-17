import useResource from './useResource';
import { queryString } from '../api/client';

export default function useAvailability(id, start, end) {
  const valid = start && end && new Date(end) > new Date(start);
  return useResource(valid ? `/vehicles/${id}?${queryString({ starts_at: new Date(start).toISOString(), ends_at: new Date(end).toISOString() })}` : null);
}
