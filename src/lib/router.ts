import { useEffect, useState } from 'react';

// Minimal hash router: refresh-safe and works on any static host.

export type Route =
  | { name: 'landing' }
  | { name: 'setup' }
  | { name: 'dashboard' }
  | { name: 'how' }
  | { name: 'archive' }
  | { name: 'results' }
  | { name: 'lab'; id: number }
  | { name: 'science'; id: number }
  | { name: 'demo'; id: number };

export function parseHash(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const id = Number(parts[1]) || 1;
  switch (parts[0]) {
    case 'setup':
      return { name: 'setup' };
    case 'dashboard':
      return { name: 'dashboard' };
    case 'how':
      return { name: 'how' };
    case 'archive':
      return { name: 'archive' };
    case 'results':
      return { name: 'results' };
    case 'lab':
      return { name: 'lab', id };
    case 'science':
      return { name: 'science', id };
    case 'demo':
      return { name: 'demo', id };
    default:
      return { name: 'landing' };
  }
}

export const routeKey = (r: Route) => ('id' in r ? `${r.name}/${r.id}` : r.name);

export function navigate(path: string) {
  const target = path.startsWith('#') ? path : `#/${path.replace(/^\//, '')}`;
  if (window.location.hash !== target) window.location.hash = target;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  useEffect(() => {
    const on = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}
