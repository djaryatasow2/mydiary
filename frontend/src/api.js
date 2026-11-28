const BASE = import.meta.env.VITE_API_URL || '/api';

export const tokens = {
  set({ access, refresh }) {
    if (access) localStorage.setItem('md_access', access);
    if (refresh) localStorage.setItem('md_refresh', refresh);
  },
  clear() {
    localStorage.removeItem('md_access');
    localStorage.removeItem('md_refresh');
  },
  has: () => !!localStorage.getItem('md_access'),
};

let refreshing = null;
function doRefresh() {
  const refresh = localStorage.getItem('md_refresh');
  if (!refresh) return Promise.resolve(false);
  if (!refreshing) {
    refreshing = fetch(`${BASE}/auth/refresh/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh }),
    })
      .then(async (r) => {
        if (!r.ok) return false;
        tokens.set(await r.json());
        return true;
      })
      .catch(() => false)
      .finally(() => { refreshing = null; });
  }
  return refreshing;
}

export async function api(path, { method = 'GET', body, auth = true, retry = true } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const access = localStorage.getItem('md_access');
  if (auth && access) headers.Authorization = `Bearer ${access}`;

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401 && auth && retry && (await doRefresh())) {
    return api(path, { method, body, auth, retry: false });
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && auth) {
      tokens.clear();
      window.dispatchEvent(new Event('md:logout'));
    }
    throw { status: res.status, data };
  }
  return data;
}

/** Transforme une erreur DRF en phrase lisible. */
export function errorText(e) {
  if (!e || !e.data) return "Impossible de joindre le serveur. Vérifie que Django tourne.";
  const d = e.data;
  if (typeof d === 'string') return d;
  if (d.detail) return d.detail;
  return Object.entries(d)
    .map(([k, v]) => `${k} : ${Array.isArray(v) ? v.join(' ') : v}`)
    .join(' · ');
}
