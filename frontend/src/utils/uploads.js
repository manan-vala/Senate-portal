/**
 * Build a browser URL for a stored upload path (/uploads/pdfs/...).
 * Uses VITE_BACKEND_URL when set; otherwise relies on the Vite /uploads proxy.
 */
export function resolveUploadUrl(storedPath) {
  if (!storedPath) return '';
  if (/^https?:\/\//i.test(storedPath)) return storedPath;

  const path = storedPath.startsWith('/') ? storedPath : `/${storedPath}`;
  const backend = (import.meta.env.VITE_BACKEND_URL || '')
    .replace(/\/api\/?$/, '')
    .replace(/\/$/, '');
  return backend ? `${backend}${path}` : path;
}

export function getUploadFileExtension(storedPath) {
  if (!storedPath) return '';
  const clean = storedPath.split('?')[0];
  const dot = clean.lastIndexOf('.');
  return dot === -1 ? '' : clean.slice(dot).toLowerCase();
}

export function getAbsoluteUploadUrl(storedPath) {
  const url = resolveUploadUrl(storedPath);
  if (!url) return '';
  if (/^https?:\/\//i.test(url)) return url;
  if (typeof window === 'undefined') return url;
  return `${window.location.origin}${url.startsWith('/') ? url : `/${url}`}`;
}

export function getOfficeEmbedUrl(storedPath) {
  const absolute = getAbsoluteUploadUrl(storedPath);
  if (!absolute) return '';
  return `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(absolute)}`;
}

export function getMinutesFileKind(minutes) {
  if (!minutes) return null;
  if (minutes.pdfUrl) return { path: minutes.pdfUrl, kind: 'pdf' };
  if (minutes.docUrl) {
    const ext = getUploadFileExtension(minutes.docUrl);
    if (ext === '.docx') return { path: minutes.docUrl, kind: 'docx' };
    return { path: minutes.docUrl, kind: 'doc' };
  }
  return null;
}

export function getMinutesFileLabel(minutes) {
  const info = getMinutesFileKind(minutes);
  if (!info) return 'Document';
  if (info.kind === 'pdf') return 'PDF';
  if (info.kind === 'docx') return 'DOCX';
  return 'DOC';
}
