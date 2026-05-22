import express from 'express';
import {
  getUpcoming,
  getStats,
  getMeetings,
  getMeetingById,
  createMeeting,
  updateMeeting,
  openSubmissions,
  closeSubmissions,
  scheduleConfirmed,
  addAnnouncement,
  removeAnnouncement,
  deleteMeeting
} from '../controllers/senateMeetingController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public Routes
router.get('/upcoming', getUpcoming);
router.get('/stats', getStats);

// Protected Routes (All Roles)
router.get('/', protect, authorizeRoles('vp', 'senator', 'gs', 'campus_janta'), getMeetings);
router.get('/:id', protect, authorizeRoles('vp', 'senator', 'gs', 'campus_janta'), getMeetingById);

// Protected Routes (VP Only)
router.post('/', protect, authorizeRoles('vp'), createMeeting);
router.patch('/:id', protect, authorizeRoles('vp'), updateMeeting);
router.delete('/:id', protect, authorizeRoles('vp'), deleteMeeting);

router.patch('/:id/open', protect, authorizeRoles('vp'), openSubmissions);
router.patch('/:id/close', protect, authorizeRoles('vp'), closeSubmissions);
router.patch('/:id/schedule', protect, authorizeRoles('vp'), scheduleConfirmed);

router.post('/:id/announcements', protect, authorizeRoles('vp'), addAnnouncement);
router.delete('/:id/announcements/:announcementIndex', protect, authorizeRoles('vp'), removeAnnouncement);

export default router;
