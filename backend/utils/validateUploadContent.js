import fs from 'fs';
import path from 'path';
import { resolveUploadPath } from './uploadFiles.js';

/**
 * Returns an error message if the file content does not match its extension.
 * Returns null when the file is valid.
 */
export function getUploadContentError(filePath) {
  if (!filePath || !fs.existsSync(filePath)) {
    return 'File not found';
  }

  const ext = path.extname(filePath).toLowerCase();
  const header = Buffer.alloc(8);
  const fd = fs.openSync(filePath, 'r');
  try {
    fs.readSync(fd, header, 0, 8, 0);
  } finally {
    fs.closeSync(fd);
  }

  if (ext === '.pdf') {
    if (!header.toString('utf8', 0, 5).startsWith('%PDF')) {
      return 'Invalid PDF. The file may be corrupted or saved from a web page. Please export or download a real PDF and try again.';
    }
    return null;
  }

  if (ext === '.docx') {
    if (header[0] !== 0x50 || header[1] !== 0x4b) {
      return 'Invalid DOCX file.';
    }
    return null;
  }

  if (ext === '.doc') {
    if (header[0] !== 0xd0 || header[1] !== 0xcf) {
      return 'Invalid DOC file.';
    }
    return null;
  }

  return 'Unsupported file type';
}

export function isUploadContentValid(storedPath) {
  const fullPath = resolveUploadPath(storedPath);
  if (!fullPath || !fs.existsSync(fullPath)) return false;
  return getUploadContentError(fullPath) === null;
}

export function removeMulterFiles(files) {
  if (!files) return;
  const all = [...(files.document || []), ...(files.supporting || [])];
  all.forEach((file) => {
    try {
      if (file?.path) fs.unlinkSync(file.path);
    } catch {
      // ignore cleanup errors
    }
  });
}

export function validateUploadedFiles(req, res, next) {
  const files = req.files;
  if (!files) return next();

  const all = [...(files.document || []), ...(files.supporting || [])];
  for (const file of all) {
    const error = getUploadContentError(file.path);
    if (error) {
      removeMulterFiles(files);
      return res.status(400).json({ message: error });
    }
  }

  return next();
}
