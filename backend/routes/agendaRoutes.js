import express from 'express';
import {
  createAgenda,
  getAgendas,
  getAgendaById,
  updateAgenda,
  deleteAgenda,
  getStats,
  reviewAgenda,
  addDiscussion,
} from '../controllers/AgendaController.js';
import { protect } from '../middleware/authMiddleware.js';
import { roleMiddleware } from '../middleware/roleMiddleware.js';
import uploadDocument from '../middleware/uploadpdf.js';
import { validateUploadedFiles } from '../utils/validateUploadContent.js';

const router = express.Router();

// Create an agenda (vp/gs/senator) - accept one main document and multiple supporting files
router.post(
  '/',
  protect,
  roleMiddleware('vp', 'gs', 'senator'),
  uploadDocument.fields([
    { name: 'document', maxCount: 1 },
    { name: 'supporting', maxCount: 5 },
  ]),
  validateUploadedFiles,
  createAgenda,
);

// List agendas. VP sees all; gs/senator see own only
router.get('/', protect, roleMiddleware('vp', 'gs', 'senator'), getAgendas);

// VP only - aggregate stats
router.get('/stats', protect, roleMiddleware('vp'), getStats);

// Get single agenda - ownership checked in controller
router.get('/:id', protect, roleMiddleware('vp', 'gs', 'senator'), getAgendaById);

// Update agenda (submitter editable while submitted; VP may perform some actions via review endpoint)
router.patch(
  '/:id',
  protect,
  roleMiddleware('vp', 'gs', 'senator'),
  uploadDocument.fields([
    { name: 'document', maxCount: 1 },
    { name: 'supporting', maxCount: 5 },
  ]),
  validateUploadedFiles,
  updateAgenda,
);

// Delete agenda (submitter when submitted OR VP)
router.delete('/:id', protect, roleMiddleware('vp', 'gs', 'senator'), deleteAgenda);

// VP only - review (accept/reject/merge) and assign item number
router.patch('/:id/review', protect, roleMiddleware('vp'), reviewAgenda);

// VP only - post-meeting discussion notes
router.patch('/:id/discussion', protect, roleMiddleware('vp'), addDiscussion);

export default router;
