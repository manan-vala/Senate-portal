import express from 'express';
import {
  listMinutes,
  generateMinutes,
  getMinutesForMeeting,
  publishMinutes,
  uploadMinutesFile,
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
router.post('/upload/:senateId', protect, roleMiddleware('vp'), uploadDocument.single('file'), uploadMinutesFile);

export default router;
