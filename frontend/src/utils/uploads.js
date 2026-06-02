/**
 * Build a browser URL for a stored upload path (/uploads/pdfs/...).
 * Uses VITE_BACKEND_URL when set; otherwise relies on the Vite /uploads proxy.
 */
export function resolveUploadUrl(storedPath) {
  if (!storedPath) return '';
  if (/^https?:\/\//i.test(storedPath)) return storedPath;

  const path = storedPath.startsWith('/') ? storedPath : `/${storedPath}`;
  const backend = (import.meta.env.VITE_BACKEND_URL || '').replace(/\/$/, '');
  return backend ? `${backend}${path}` : path;
}
