import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { isUploadContentValid } from './validateUploadContent.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(__dirname, '..');

export function resolveUploadPath(storedPath) {
  if (!storedPath || typeof storedPath !== 'string') return null;
  const relative = storedPath.replace(/^\//, '');
  return path.join(backendRoot, relative);
}

export function uploadFileExists(storedPath) {
  const fullPath = resolveUploadPath(storedPath);
  return Boolean(fullPath && fs.existsSync(fullPath));
}

export function enrichAgendaWithFileAvailability(agenda) {
  const doc = typeof agenda.toObject === 'function' ? agenda.toObject() : { ...agenda };

  const mainExists = uploadFileExists(doc.mainDocument);
  doc.mainDocumentAvailable = mainExists && isUploadContentValid(doc.mainDocument);
  doc.mainDocumentInvalid = mainExists && !doc.mainDocumentAvailable;
  doc.supportingFilesAvailable = Array.isArray(doc.supportingFiles)
    ? doc.supportingFiles.map((filePath) => {
        const exists = uploadFileExists(filePath);
        const valid = exists && isUploadContentValid(filePath);
        return {
          path: filePath,
          available: valid,
          invalid: exists && !valid,
        };
      })
    : [];

  return doc;
}
