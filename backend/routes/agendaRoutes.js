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
import { protect, authorizeRoles, blockCampusJanta } from '../middleware/authMiddleware.js';

const router = express.Router();

// Create an agenda (senator/gs/vp) - campus_janta blocked
router.post('/', protect, blockCampusJanta, createAgenda);

// List agendas. VP sees all; senator/gs see own only - campus_janta blocked
router.get('/', protect, blockCampusJanta, getAgendas);

// VP only - aggregate stats
router.get('/stats', protect, authorizeRoles('vp'), getStats);

// Get single agenda - campus_janta blocked; ownership checked in controller
router.get('/:id', protect, blockCampusJanta, getAgendaById);

// Update agenda (submitter editable while submitted; VP may perform some actions via review endpoint)
router.patch('/:id', protect, blockCampusJanta, updateAgenda);

// Delete agenda (submitter when submitted OR VP)
router.delete('/:id', protect, blockCampusJanta, deleteAgenda);

// VP only - review (accept/reject/merge) and assign item number
router.patch('/:id/review', protect, authorizeRoles('vp'), reviewAgenda);

// VP only - post-meeting discussion notes
router.patch('/:id/discussion', protect, authorizeRoles('vp'), addDiscussion);

export default router;
