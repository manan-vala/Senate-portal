import SenateMeeting from '../models/Senatemeeting.js';
import Minutes from '../models/Minutes.js';
import { notifyMeetingLifecycle } from '../utils/meetingNotifications.js';
import {
  normalizeMeetingType,
  isValidMeetingTypeInput,
  MEETING_TYPE,
} from '../utils/meetingType.js';

const roleBasedStatusFilter = (user) => {
  if (!user) return { status: 'completed' };
  if (user.role === 'vp') return {};
  if (user.role === 'gs') {
    return { status: { $in: ['open', 'review', 'scheduled', 'completed'] } };
  }
  if (user.role === 'senator') {
    return { status: { $in: ['open', 'review', 'scheduled', 'completed'] } };
  }
  return { status: 'completed' };
};

export const getUpcoming = async (req, res) => {
  try {
    const meetings = await SenateMeeting.find({ status: 'open' }).sort({
      submissionDeadline: 1,
    });
    res.json(meetings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getPublicMeetings = async (req, res) => {
  try {
    const [conducted, scheduled] = await Promise.all([
      SenateMeeting.find({ status: 'completed' }).sort({ meetingDate: -1, meetingNumber: -1 }),
      SenateMeeting.find({ status: { $in: ['open', 'review', 'scheduled'] } }).sort({
        meetingDate: 1,
        meetingNumber: 1,
      }),
    ]);

    const conductedIds = conducted.map((m) => m._id);
    const publishedMinutes = conductedIds.length
      ? await Minutes.find({
          senate: { $in: conductedIds },
          isPublished: true,
          $or: [
            { pdfUrl: { $exists: true, $ne: '' } },
            { docUrl: { $exists: true, $ne: '' } },
          ],
        }).select('senate publishedAt pdfUrl docUrl')
      : [];

    const minutesByMeeting = new Map(
      publishedMinutes.map((m) => [String(m.senate), m]),
    );

    const conductedWithMinutes = conducted.map((meeting) => {
      const minutes = minutesByMeeting.get(String(meeting._id));
      return {
        ...meeting.toObject(),
        hasPublishedMinutes: Boolean(minutes),
        minutesPublishedAt: minutes?.publishedAt || null,
      };
    });

    res.json({ conducted: conductedWithMinutes, scheduled });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getStats = async (req, res) => {
  try {
    const total = await SenateMeeting.countDocuments();
    const completed = await SenateMeeting.countDocuments({ status: 'completed' });
    const scheduled = await SenateMeeting.countDocuments({ status: 'scheduled' });
    res.json({ total, completed, scheduled });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMeetings = async (req, res) => {
  try {
    const filter = roleBasedStatusFilter(req.user);
    const meetings = await SenateMeeting.find(filter).sort({ meetingDate: -1, createdAt: -1 });
    res.json(meetings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMeetingById = async (req, res) => {
  try {
    const meeting = await SenateMeeting.findById(req.params.id);
    if (!meeting) return res.status(404).json({ message: 'Meeting not found' });
    
    const filter = roleBasedStatusFilter(req.user);
    if (filter.status) {
      if (typeof filter.status === 'string' && meeting.status !== filter.status) {
         return res.status(403).json({ message: 'Not authorized to view this meeting' });
      } else if (filter.status.$in && !filter.status.$in.includes(meeting.status)) {
         return res.status(403).json({ message: 'Not authorized to view this meeting' });
      }
    }
    res.json(meeting);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


export const createMeeting = async (req, res) => {
  try {
    const { title, meetingNumber, meetingType, submissionStartDate, submissionDeadline, meetingDate, meetingTime, venue } = req.body;

    if (meetingType && !isValidMeetingTypeInput(meetingType)) {
      return res.status(400).json({ message: 'Invalid meetingType. Use "senate" or "sec".' });
    }

    const meeting = new SenateMeeting({
      title,
      meetingNumber,
      meetingType: normalizeMeetingType(meetingType) || MEETING_TYPE.SENATE,
      submissionStartDate,
      submissionDeadline,
      meetingDate,
      meetingTime,
      venue,
      status: 'draft',
      announcements: []
    });

    const createdMeeting = await meeting.save();
    res.status(201).json(createdMeeting);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateMeeting = async (req, res) => {
  try {
    const meeting = await SenateMeeting.findById(req.params.id);
    if (!meeting) return res.status(404).json({ message: 'Meeting not found' });

    if (!['draft', 'open'].includes(meeting.status)) {
      return res.status(400).json({ message: 'Meeting is locked and cannot be edited in its current status' });
    }

    const { title, meetingNumber, meetingType, submissionStartDate, submissionDeadline, meetingDate, meetingTime, venue } = req.body;

    const previous = {
      submissionStartDate: meeting.submissionStartDate?.getTime?.() ?? null,
      submissionDeadline: meeting.submissionDeadline?.getTime?.() ?? null,
      meetingDate: meeting.meetingDate?.getTime?.() ?? null,
      meetingTime: meeting.meetingTime,
      venue: meeting.venue,
    };

    if (title) meeting.title = title;
    if (meetingNumber) meeting.meetingNumber = meetingNumber;
    if (meetingType) {
      if (!isValidMeetingTypeInput(meetingType)) {
        return res.status(400).json({ message: 'Invalid meetingType. Use "senate" or "sec".' });
      }
      meeting.meetingType = normalizeMeetingType(meetingType);
    }
    if (submissionStartDate) meeting.submissionStartDate = submissionStartDate;
    if (submissionDeadline) meeting.submissionDeadline = submissionDeadline;
    if (meetingDate) meeting.meetingDate = meetingDate;
    if (meetingTime) meeting.meetingTime = meetingTime;
    if (venue) meeting.venue = venue;

    const updatedMeeting = await meeting.save();

    const eventTypes = [];
    if (
      submissionDeadline &&
      previous.submissionDeadline !== updatedMeeting.submissionDeadline?.getTime?.()
    ) {
      eventTypes.push('deadline');
    }
    const scheduleChanged =
      (submissionStartDate &&
        previous.submissionStartDate !== updatedMeeting.submissionStartDate?.getTime?.()) ||
      (meetingDate && previous.meetingDate !== updatedMeeting.meetingDate?.getTime?.()) ||
      (meetingTime && previous.meetingTime !== updatedMeeting.meetingTime) ||
      (venue && previous.venue !== updatedMeeting.venue);
    if (scheduleChanged) {
      eventTypes.push('meeting_updated');
    }
    if (eventTypes.length) {
      await notifyMeetingLifecycle(req, updatedMeeting, [...new Set(eventTypes)]);
    }

    res.json(updatedMeeting);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const openSubmissions = async (req, res) => {
  try {
    const meeting = await SenateMeeting.findById(req.params.id);
    if (!meeting) return res.status(404).json({ message: 'Meeting not found' });

    if (meeting.status !== 'draft') {
      return res.status(400).json({ message: `Cannot open submissions from status: ${meeting.status}` });
    }

    if (new Date(meeting.submissionDeadline) < new Date()) {
       return res.status(400).json({ message: 'Submission deadline is in the past. Please update it before opening.' });
    }

    meeting.status = 'open';
    const updatedMeeting = await meeting.save();
    await notifyMeetingLifecycle(req, updatedMeeting, ['submission_open']);
    res.json(updatedMeeting);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const closeSubmissions = async (req, res) => {
  try {
    const meeting = await SenateMeeting.findById(req.params.id);
    if (!meeting) return res.status(404).json({ message: 'Meeting not found' });

    if (meeting.status !== 'open') {
      return res.status(400).json({ message: `Cannot close submissions from status: ${meeting.status}` });
    }

    meeting.status = 'review';
    const updatedMeeting = await meeting.save();
    await notifyMeetingLifecycle(req, updatedMeeting, ['submission_closed']);
    res.json(updatedMeeting);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const scheduleConfirmed = async (req, res) => {
  try {
    const meeting = await SenateMeeting.findById(req.params.id);
    if (!meeting) return res.status(404).json({ message: 'Meeting not found' });

    if (meeting.status !== 'review') {
      return res.status(400).json({ message: `Cannot schedule meeting from status: ${meeting.status}` });
    }

    meeting.status = 'scheduled';
    const updatedMeeting = await meeting.save();
    await notifyMeetingLifecycle(req, updatedMeeting, ['meeting']);
    res.json(updatedMeeting);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const markCompleted = async (meetingId) => {
    const meeting = await SenateMeeting.findById(meetingId);
    if (!meeting || meeting.status !== 'scheduled') {
      throw new Error('Meeting not found or not in scheduled state');
    }
    meeting.status = 'completed';
    return await meeting.save();
};

export const addAnnouncement = async (req, res) => {
  try {
    const meeting = await SenateMeeting.findById(req.params.id);
    if (!meeting) return res.status(404).json({ message: 'Meeting not found' });

    if (req.body.text) {
      meeting.announcements.push(req.body.text);
      const updatedMeeting = await meeting.save();
      await notifyMeetingLifecycle(req, updatedMeeting, ['announcement'], req.body.text);
      res.json(updatedMeeting);
    } else {
      res.status(400).json({ message: 'Announcement text is required' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};


export const removeAnnouncement = async (req, res) => {
  try {
    const meeting = await SenateMeeting.findById(req.params.id);
    if (!meeting) return res.status(404).json({ message: 'Meeting not found' });

    const index = parseInt(req.params.announcementIndex, 10);
    if (index >= 0 && index < meeting.announcements.length) {
      meeting.announcements.splice(index, 1);
      const updatedMeeting = await meeting.save();
      res.json(updatedMeeting);
    } else {
      res.status(404).json({ message: 'Announcement not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};


/** Resend navbar notifications for the meeting's current status (e.g. already-open meetings). */
export const notifyMeetingMembers = async (req, res) => {
  try {
    const meeting = await SenateMeeting.findById(req.params.id);
    if (!meeting) return res.status(404).json({ message: 'Meeting not found' });

    const eventByStatus = {
      open: ['submission_open'],
      review: ['submission_closed'],
      scheduled: ['meeting'],
    };
    const eventTypes = eventByStatus[meeting.status];
    if (!eventTypes?.length) {
      return res.status(400).json({
        message: `Cannot notify members while meeting status is "${meeting.status}". Open submissions first.`,
      });
    }

    const result = await notifyMeetingLifecycle(req, meeting, eventTypes, req.body?.text);
    res.json({
      message: `Sent ${result.created || 0} notification(s)`,
      ...result,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteMeeting = async (req, res) => {
  try {
    const meeting = await SenateMeeting.findById(req.params.id);
    if (!meeting) return res.status(404).json({ message: 'Meeting not found' });

    if (meeting.status !== 'draft') {
      return res.status(400).json({ message: 'Hard delete is only allowed on draft meetings. Once opened, it becomes a permanent record.' });
    }

    await meeting.deleteOne();
    res.json({ message: 'Meeting removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
