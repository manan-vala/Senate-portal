import express from 'express';
import {
  listMinutes,
  generateMinutes,
  getMinutesForMeeting,
  publishMinutes,
  uploadMinutesFile,
  replaceMinutesFile,
  deleteMinutesFile,
} from '../controllers/MinutesController.js';
import { protect } from '../middleware/authMiddleware.js';
import { roleMiddleware } from '../middleware/roleMiddleware.js';
import uploadDocument from '../middleware/uploadpdf.js';

const router = express.Router();

// Published MoM archive. VP sees drafts as well.
router.get('/', protect, listMinutes);

// VP only - triggers AI generation (placeholder)
router.post('/generate/:senateId', protect, roleMiddleware('vp'), generateMinutes);

// Get MoM for a specific meeting. Non-VP only get published MoM.
router.get('/:senateId', protect, getMinutesForMeeting);

// VP only - publish minutes; marks meeting as completed
router.patch('/:id/publish', protect, roleMiddleware('vp'), publishMinutes);

// VP only - upload minutes document (pdf/docx)
router.post('/upload/:senateId', protect, roleMiddleware('vp', 'admin'), uploadDocument.single('file'), uploadMinutesFile);

// VP only - replace or delete an uploaded minutes file
router.put('/file/:id', protect, roleMiddleware('vp', 'admin'), uploadDocument.single('file'), replaceMinutesFile);
router.delete('/file/:id', protect, roleMiddleware('vp', 'admin'), deleteMinutesFile);

export default router;
