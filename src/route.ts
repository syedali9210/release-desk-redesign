import { useEffect, useState } from 'react';

// Scroll position is restored by hand so returning to the list lands where the reader left it.
window.history.scrollRestoration = 'manual';

let listScroll = 0;

export function savedListScroll() {
  return listScroll;
}

export function parseHash(hash: string) {
  const [path = '', query = ''] = hash.replace(/^#/, '').split('?');
  const isList = path === '' || path === '/';
  return { path, isList, params: new URLSearchParams(query) };
}

export function listHash(search: string, status: string) {
  const params = new URLSearchParams();
  if (status) params.set('status', status);
  if (search) params.set('q', search);
  const query = params.toString();
  return query ? `#/?${query}` : '#/';
}

export function useHash() {
  const [hash, setHash] = useState(window.location.hash);

  useEffect(() => {
    const update = (event: HashChangeEvent) => {
      if (parseHash(new URL(event.oldURL).hash).isList) listScroll = window.scrollY;
      setHash(window.location.hash);
    };
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);

  /** Update the URL without adding a history entry, so typing in search does not fill up Back. */
  function replaceHash(next: string) {
    window.history.replaceState(null, '', next);
    setHash(next);
  }

  return [hash, replaceHash] as const;
}
