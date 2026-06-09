/** Public files from /public, respecting Vite base (e.g. /dev/senate-portal/). */
export const publicAsset = (path = '') => {
  const base = import.meta.env.BASE_URL || '/';
  const clean = String(path).replace(/^\//, '');
  return `${base}${clean}`;
};

/** Backend origin without /api suffix (for /auth, /uploads). */
export const getBackendOrigin = () => {
  const configured = (import.meta.env.VITE_BACKEND_URL || '').replace(/\/$/, '');
  if (configured) {
    return configured.replace(/\/api\/?$/, '');
  }
  return 'http://localhost:5000';
};

export const getMicrosoftLoginUrl = (origin = '') => {
  const resolvedOrigin = origin || (typeof window !== 'undefined' ? window.location.origin : '');
  const query = `origin=${encodeURIComponent(resolvedOrigin)}`;
  return `${getBackendOrigin()}/auth/microsoft?${query}`;
};
