import Minutes from '../models/Minutes.js';
import Agenda from '../models/Agenda.js';
import SenateMeeting from '../models/Senatemeeting.js';
import { markCompleted } from './senateMeetingController.js';
import Notification from '../models/Notification.js';
import path from 'path';
import fs from 'fs';
import { resolveUploadPath } from '../utils/uploadFiles.js';

const removeStoredUpload = (storedPath) => {
  const fullPath = resolveUploadPath(storedPath);
  if (fullPath && fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
};

const clearMinutesUploadFiles = (minutes) => {
  if (minutes.pdfUrl) {
    removeStoredUpload(minutes.pdfUrl);
    minutes.pdfUrl = undefined;
  }
  if (minutes.docUrl) {
    removeStoredUpload(minutes.docUrl);
    minutes.docUrl = undefined;
  }
};

const applyUploadedFileToMinutes = (minutes, file) => {
  const ext = path.extname(file.filename).toLowerCase();
  const fileUrl = `/uploads/pdfs/${file.filename}`;
  if (ext === '.pdf') {
    minutes.pdfUrl = fileUrl;
    minutes.docUrl = undefined;
  } else {
    minutes.docUrl = fileUrl;
    minutes.pdfUrl = undefined;
  }
};

const minutesListQuery = () =>
  Minutes.find({
    isPublished: true,
    $or: [
      { pdfUrl: { $exists: true, $ne: '' } },
      { docUrl: { $exists: true, $ne: '' } },
    ],
  })
    .populate('senate', 'title meetingNumber meetingDate meetingTime venue status')
    .sort({ publishedAt: -1 });

const canManageMinutes = (user) =>
  user && (user.role === 'vp' || user.role === 'admin');

export const listMinutes = async (req, res) => {
  try {
    if (canManageMinutes(req.user)) {
      const all = await Minutes.find({})
        .populate('senate', 'title meetingNumber meetingDate meetingTime venue status')
        .sort({ createdAt: -1 });
      return res.json(all);
    }

    const published = await minutesListQuery();
    res.json(published);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const generateMinutes = async (req, res) => {
  try {
    const { senateId } = req.params;
    const meeting = await SenateMeeting.findById(senateId);
    if (!meeting) return res.status(404).json({ message: 'Meeting not found' });

    // Aggregate agendas for the meeting and build minutes items
    const agendas = await Agenda.find({ senate: senateId }).sort({ itemNumber: 1 }).lean();
    if (!agendas || agendas.length === 0) {
      return res.status(400).json({ message: 'No agendas found for this meeting' });
    }

    const items = agendas.map(a => ({
      itemNumber: a.itemNumber || null,
      agendaTitle: a.title,
      discussion: a.discussionNotes || '',
      consensus: a.consensus || '',
      planOfAction: a.planOfAction || '',
      agenda: a._id,
    }));

    const rawAiOutput = 'AI generation placeholder: merged discussion notes.';

    let minutes = await Minutes.findOne({ senate: senateId });
    if (minutes) {
      minutes.items = items;
      minutes.rawAiOutput = rawAiOutput;
      minutes.isPublished = false;
      minutes.publishedAt = undefined;
      minutes = await minutes.save();
    } else {
      minutes = await Minutes.create({ senate: senateId, items, rawAiOutput });
    }

    res.status(201).json(minutes);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const getMinutesForMeeting = async (req, res) => {
  try {
    const { senateId } = req.params;
    const minutes = await Minutes.findOne({ senate: senateId }).populate('items.agenda', 'title agendaId');
    if (!minutes) return res.status(404).json({ message: 'Minutes not found for this meeting' });

    if (!minutes.isPublished && !canManageMinutes(req.user)) {
      return res.status(403).json({ message: 'Minutes not published' });
    }

    res.json(minutes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const publishMinutes = async (req, res) => {
  try {
    const minutes = await Minutes.findById(req.params.id);
    if (!minutes) return res.status(404).json({ message: 'Minutes not found' });

    minutes.isPublished = true;
    minutes.publishedAt = new Date();
    const updated = await minutes.save();

    // Attempt to mark meeting completed; swallow error but return minutes
    try {
      await markCompleted(updated.senate);
    } catch (e) {
      // If markCompleted fails (e.g., meeting not in scheduled state), do not block publishing
    }

    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const uploadMinutesFile = async (req, res) => {
  try {
    const { senateId } = req.params;
    if (!req.file) return res.status(400).json({ message: 'File is required' });

    const meeting = await SenateMeeting.findById(senateId);
    if (!meeting) return res.status(404).json({ message: 'Meeting not found' });

    let minutes = await Minutes.findOne({ senate: senateId });
    if (!minutes) {
      minutes = new Minutes({ senate: senateId, items: [] });
    }

    // Determine whether it's pdf or doc
    clearMinutesUploadFiles(minutes);
    applyUploadedFileToMinutes(minutes, req.file);

    minutes.isPublished = true;
    minutes.publishedAt = new Date();
    const updated = await minutes.save();

    // Attempt to mark meeting completed; ignore failures
    try {
      await markCompleted(updated.senate);
    } catch (e) {}

    // Send notifications to all active users about published minutes
    const users = await (await import('../models/User.js')).default.find({ isActive: true }).select('_id').lean();
    const docs = users.map(u => ({
      recipient: u._id,
      title: `Minutes published: ${meeting.title}`,
      message: `Minutes for ${meeting.title} (Meeting ${meeting.meetingNumber}) have been published. View them on the Minutes page.`,
      type: 'MEETING_ANNOUNCEMENT',
      relatedEntity: { entityId: updated._id, entityType: 'Minutes' }
    }));

    if (docs.length) await Notification.insertMany(docs);

    res.status(201).json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const replaceMinutesFile = async (req, res) => {
  try {
    const { id } = req.params;
    if (!req.file) return res.status(400).json({ message: 'File is required' });

    const minutes = await Minutes.findById(id);
    if (!minutes) return res.status(404).json({ message: 'Minutes not found' });
    if (!minutes.pdfUrl && !minutes.docUrl) {
      return res.status(400).json({ message: 'No uploaded minutes file exists for this meeting' });
    }

    const meeting = await SenateMeeting.findById(minutes.senate);
    if (!meeting) return res.status(404).json({ message: 'Meeting not found' });

    clearMinutesUploadFiles(minutes);
    applyUploadedFileToMinutes(minutes, req.file);
    minutes.isPublished = true;
    minutes.publishedAt = new Date();
    const updated = await minutes.save();

    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteMinutesFile = async (req, res) => {
  try {
    const { id } = req.params;
    const minutes = await Minutes.findById(id);
    if (!minutes) return res.status(404).json({ message: 'Minutes not found' });
    if (!minutes.pdfUrl && !minutes.docUrl) {
      return res.status(400).json({ message: 'No uploaded minutes file to delete' });
    }

    clearMinutesUploadFiles(minutes);
    minutes.isPublished = false;
    minutes.publishedAt = undefined;
    const updated = await minutes.save();

    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export default {
  listMinutes,
  generateMinutes,
  getMinutesForMeeting,
  publishMinutes,
  uploadMinutesFile,
  replaceMinutesFile,
  deleteMinutesFile,
};
