/**
 * Resolve a public-folder asset path for subpath deployments (e.g. /dev/senate-portal/).
 */
export const publicUrl = (path = '') => {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedPath = path.startsWith('/') ? path.slice(1) : path;
  return `${base}${normalizedPath}`;
};
