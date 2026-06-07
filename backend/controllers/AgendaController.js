import Agenda from '../models/Agenda.js';
import SenateMeeting from '../models/SenateMeeting.js';
import mongoose from 'mongoose';
import { enrichAgendaWithFileAvailability } from '../utils/uploadFiles.js';
import {
  getAllowedSubmitterRoles,
  getSenatorSubmitBlockedMessage,
} from '../utils/meetingType.js';

const assertValidItemNumber = (itemNumber) => {
	if (typeof itemNumber !== 'number' || Number.isNaN(itemNumber) || itemNumber < 1 || !Number.isInteger(itemNumber)) {
		return 'Item number must be a positive whole number';
	}
	return null;
};

export const createAgenda = async (req, res) => {
	try {
		const { title, description, boardOrConstituency, senate } = req.body;

		if (!description || !boardOrConstituency || !senate) {
			return res.status(400).json({ message: 'Missing required fields' });
		}

		// Require a valid SenateMeeting ObjectId (no meeting-number fallback)
		if (!senate || !mongoose.Types.ObjectId.isValid(senate)) {
			return res.status(400).json({ message: 'senate must be a valid SenateMeeting id' });
		}
		const meeting = await SenateMeeting.findById(senate);
		if (!meeting) return res.status(404).json({ message: 'Associated meeting not found' });
		if (meeting.status !== 'open') return res.status(400).json({ message: 'Submissions are not open for this meeting' });
		const allowedSubmitters = getAllowedSubmitterRoles(meeting.meetingType);
		if (!(req.user && allowedSubmitters.includes(req.user.role))) {
			const blocked = getSenatorSubmitBlockedMessage(meeting.meetingType);
			return res.status(403).json({
				message:
					blocked ||
					'Not authorized to submit an agenda for this meeting type',
			});
		}

		// Attach uploaded files (if any) and require main document
		const files = req.files || {};
		if (!files.document || !files.document[0]) {
			return res.status(400).json({ message: 'Agenda document is required' });
		}
		const mainDocument = files.document && files.document[0] ? `/uploads/pdfs/${files.document[0].filename}` : null;
		const supportingFiles = files.supporting ? files.supporting.map(f => `/uploads/pdfs/${f.filename}`) : [];

		const agenda = new Agenda({
			title,
			description,
			boardOrConstituency,
			senate: meeting._id,
			mainDocument,
			supportingFiles,
			submittedBy: req.user._id,
		});

		const created = await agenda.save();
		res.status(201).json(created);
	} catch (error) {
		res.status(400).json({ message: error.message });
	}
};

export const getAgendas = async (req, res) => {
	try {
		const { meetingId } = req.query;

		// If meetingId provided, VP sees all agendas for that meeting; others see their own only
		if (meetingId) {
			const filter = { senate: meetingId };
			if (!(req.user && req.user.role === 'vp')) {
				filter.submittedBy = req.user._id;
			}
			const agendas = await Agenda.find(filter).sort({ createdAt: -1 }).populate('submittedBy', 'name email role');
			return res.json(agendas.map(enrichAgendaWithFileAvailability));
		}

		if (req.user && req.user.role === 'vp') {
			const all = await Agenda.find({}).sort({ createdAt: -1 }).populate('submittedBy', 'name email role');
			return res.json(all.map(enrichAgendaWithFileAvailability));
		}

		// Default: return agendas submitted by the user
		const mine = await Agenda.find({ submittedBy: req.user._id }).sort({ createdAt: -1 }).populate('submittedBy', 'name email role');
		res.json(mine.map(enrichAgendaWithFileAvailability));
	} catch (error) {
		res.status(500).json({ message: error.message });
	}
};

export const getAgendaById = async (req, res) => {
	try {
		const agenda = await Agenda.findById(req.params.id).populate('submittedBy', 'name email role').populate('senate');
		if (!agenda) return res.status(404).json({ message: 'Agenda not found' });
		// Ownership filter: VP sees all; submitter sees own; others blocked
		if (req.user && req.user.role === 'vp') return res.json(enrichAgendaWithFileAvailability(agenda));
		if (req.user && agenda.submittedBy && agenda.submittedBy._id.toString() === req.user._id.toString()) {
			return res.json(enrichAgendaWithFileAvailability(agenda));
		}
		return res.status(403).json({ message: 'Not authorized to view this agenda' });
	} catch (error) {
		res.status(500).json({ message: error.message });
	}
};

export const getStats = async (req, res) => {
	try {
		// Aggregate counts by status and by boardOrConstituency
		const statusAgg = await Agenda.aggregate([
			{ $group: { _id: '$status', count: { $sum: 1 } } }
		]);

		const boardAgg = await Agenda.aggregate([
			{ $group: { _id: '$boardOrConstituency', count: { $sum: 1 } } }
		]);

		const status = statusAgg.reduce((acc, cur) => ({ ...acc, [cur._id]: cur.count }), {});
		const boardOrConstituency = boardAgg.reduce((acc, cur) => ({ ...acc, [cur._id]: cur.count }), {});

		res.json({ status, boardOrConstituency });
	} catch (error) {
		res.status(500).json({ message: error.message });
	}
};

export const updateAgenda = async (req, res) => {
	try {
		const agenda = await Agenda.findById(req.params.id);
		if (!agenda) return res.status(404).json({ message: 'Agenda not found' });

		const isVP = req.user && req.user.role === 'vp';
		const isSubmitter = req.user && agenda.submittedBy.toString() === req.user._id.toString();

		// Submitter editable fields (submitter may edit their agenda)
		if (isSubmitter) {
			const { title, description, boardOrConstituency } = req.body;
			if (title) agenda.title = title;
			if (description) agenda.description = description;
			if (boardOrConstituency) agenda.boardOrConstituency = boardOrConstituency;

			// Allow submitter to update files as well
			const files = req.files || {};
			if (files.document && files.document[0]) {
				agenda.mainDocument = `/uploads/pdfs/${files.document[0].filename}`;
			}
			if (files.supporting) {
				agenda.supportingFiles = files.supporting.map(f => `/uploads/pdfs/${f.filename}`);
			}

			const updated = await agenda.save();
			return res.json(updated);
		}

		// VP actions: assign itemNumber, set status, vpRemarks, merge, discussion notes
		if (isVP) {
			const { itemNumber, vpRemarks, status, mergedInto, discussionNotes, consensus, planOfAction } = req.body;
			if (typeof itemNumber === 'number') {
				const itemNumberError = assertValidItemNumber(itemNumber);
				if (itemNumberError) return res.status(400).json({ message: itemNumberError });
				agenda.itemNumber = itemNumber;
			}
			if (vpRemarks !== undefined) agenda.vpRemarks = vpRemarks;
			if (status) {
				if (!['submitted', 'under_review', 'accepted', 'finalised', 'rejected', 'merged'].includes(status)) {
					return res.status(400).json({ message: 'Invalid status' });
				}
				agenda.status = status;
			}
			if (mergedInto) agenda.mergedInto = mergedInto;
			if (discussionNotes !== undefined) agenda.discussionNotes = discussionNotes;
			if (consensus !== undefined) agenda.consensus = consensus;
			if (planOfAction !== undefined) agenda.planOfAction = planOfAction;

			const updated = await agenda.save();
			return res.json(updated);
		}

		return res.status(403).json({ message: 'Not authorized to update this agenda' });
	} catch (error) {
		res.status(400).json({ message: error.message });
	}
};

export const deleteAgenda = async (req, res) => {
	try {
		const agenda = await Agenda.findById(req.params.id);
		if (!agenda) return res.status(404).json({ message: 'Agenda not found' });

		const isVP = req.user && req.user.role === 'vp';
		const isSubmitter = req.user && agenda.submittedBy.toString() === req.user._id.toString();

		if (isSubmitter) {
			await agenda.deleteOne();
			return res.json({ message: 'Agenda removed' });
		}

		if (isVP) {
			await agenda.deleteOne();
			return res.json({ message: 'Agenda removed by VP' });
		}

		return res.status(403).json({ message: 'Not authorized to delete this agenda' });
	} catch (error) {
		res.status(500).json({ message: error.message });
	}
};

export const reviewAgenda = async (req, res) => {
	try {
		const agenda = await Agenda.findById(req.params.id);
		if (!agenda) return res.status(404).json({ message: 'Agenda not found' });

		// Only VP reaches here via route-level roleMiddleware
		const { action, itemNumber, mergedInto, vpRemarks } = req.body;

		if (!action || !['accept', 'reject', 'merge', 'finalise'].includes(action)) {
			return res.status(400).json({ message: 'Invalid action. Use accept, reject, merge or finalise.' });
		}

		if (action === 'accept') {
			agenda.status = 'accepted';
			if (typeof itemNumber === 'number') {
				const itemNumberError = assertValidItemNumber(itemNumber);
				if (itemNumberError) return res.status(400).json({ message: itemNumberError });
				agenda.itemNumber = itemNumber;
			}
		} else if (action === 'reject') {
			agenda.status = 'rejected';
		} else if (action === 'merge') {
			if (!mergedInto) return res.status(400).json({ message: 'mergedInto id is required for merge action' });
			agenda.status = 'merged';
			agenda.mergedInto = mergedInto;
		} else if (action === 'finalise') {
			if (agenda.status !== 'accepted') {
				return res.status(400).json({ message: 'Only accepted agendas can be finalised' });
			}
			const resolvedItemNumber =
				typeof itemNumber === 'number' ? itemNumber : agenda.itemNumber;
			if (resolvedItemNumber == null || Number.isNaN(Number(resolvedItemNumber))) {
				return res.status(400).json({ message: 'Item number is required before finalising an agenda' });
			}
			const itemNumberError = assertValidItemNumber(Number(resolvedItemNumber));
			if (itemNumberError) return res.status(400).json({ message: itemNumberError });
			agenda.status = 'finalised';
			agenda.itemNumber = Number(resolvedItemNumber);
		}

		if (vpRemarks !== undefined) agenda.vpRemarks = vpRemarks;

		const updated = await agenda.save();
		res.json(updated);
	} catch (error) {
		res.status(400).json({ message: error.message });
	}
};

export const addDiscussion = async (req, res) => {
	try {
		const agenda = await Agenda.findById(req.params.id);
		if (!agenda) return res.status(404).json({ message: 'Agenda not found' });

		const { discussionNotes, consensus, planOfAction } = req.body;
		if (discussionNotes !== undefined) agenda.discussionNotes = discussionNotes;
		if (consensus !== undefined) agenda.consensus = consensus;
		if (planOfAction !== undefined) agenda.planOfAction = planOfAction;

		const updated = await agenda.save();
		res.json(updated);
	} catch (error) {
		res.status(400).json({ message: error.message });
	}
};

export default {
	createAgenda,
	getAgendas,
	getAgendaById,
	updateAgenda,
	deleteAgenda,
};
