import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getUploadContentError } from '../utils/validateUploadContent.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsRoot = path.join(__dirname, '..', 'uploads');

const MIME_BY_EXT = {
  '.pdf': 'application/pdf',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

const router = express.Router();

router.get('/pdfs/:filename', (req, res, next) => {
  const filename = path.basename(req.params.filename);
  const filePath = path.join(uploadsRoot, 'pdfs', filename);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ message: 'File not found' });
  }

  const contentError = getUploadContentError(filePath);
  if (contentError) {
    return res.status(415).json({
      message: contentError,
    });
  }

  const ext = path.extname(filename).toLowerCase();
  const mime = MIME_BY_EXT[ext] || 'application/octet-stream';
  const disposition = ['.pdf', '.doc', '.docx'].includes(ext) ? 'inline' : 'attachment';

  res.setHeader('Content-Type', mime);
  res.setHeader('Content-Disposition', `${disposition}; filename="${filename}"`);
  res.sendFile(filePath, (err) => {
    if (err) next(err);
  });
});

export default router;
