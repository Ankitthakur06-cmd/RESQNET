import { useEffect, useState } from 'react';
import { getRoute } from '../services/routingService';

/**
 * Given two points, resolves a real OSRM route (distance + duration + line
 * geometry), falling back to straight-line estimates if OSRM is unreachable.
 */
export function useRoute(from, to) {
  const [state, setState] = useState({ loading: true, route: null, error: null });

  useEffect(() => {
    if (!from || !to) {
      setState({ loading: false, route: null, error: null });
      return;
    }
    let cancelled = false;
    setState((s) => ({ ...s, loading: true }));
    getRoute(from, to)
      .then((route) => { if (!cancelled) setState({ loading: false, route, error: null }); })
      .catch((error) => { if (!cancelled) setState({ loading: false, route: null, error }); });
    return () => { cancelled = true; };
  }, [from?.lat, from?.lng, to?.lat, to?.lng]);

  return state;
}
