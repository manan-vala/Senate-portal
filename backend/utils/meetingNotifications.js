import Notification from '../models/Notification.js';
import User from '../models/User.js';
import {
  isSecMeeting,
  normalizeMeetingType,
  getMeetingRecipientRoles,
  getMeetingRecipientRolesLabel,
  getSecMeetingSuffix,
  getSecMeetingClosedNote,
} from './meetingType.js';

const formatDateTime = (value) => {
  if (!value) return 'TBD';
  return new Date(value).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

const formatDateOnly = (value) => {
  if (!value) return 'TBD';
  return new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

/** All Senate members are notified; SEC only restricts who may submit agendas. */
export const getMeetingNotificationRecipients = async () => {
  return User.find({
    isActive: true,
    role: { $in: ['vp', 'gs', 'senator'] },
  })
    .select('_id role')
    .lean();
};

export const buildMeetingNotificationMessages = (meeting, eventTypes = []) => {
  const m = meeting;
  const msgs = [];
  const meetingDay = m.meetingDate
    ? new Date(m.meetingDate).toLocaleDateString('en-US', { weekday: 'long' })
    : 'TBD';
  const meetingType = normalizeMeetingType(m.meetingType);
  const forRole = getMeetingRecipientRolesLabel(meetingType);
  const recipientRoles = getMeetingRecipientRoles(meetingType);

  if (eventTypes.includes('submission_open')) {
    msgs.push({
      title: `Agenda submissions open: ${m.title}`,
      message: `Agenda submissions are open from ${formatDateTime(m.submissionStartDate)} to ${formatDateTime(m.submissionDeadline)} for ${m.title} (Meeting ${m.meetingNumber})${getSecMeetingSuffix(meetingType)}.`,
      type: 'MEETING_ANNOUNCEMENT',
      metadata: {
        category: 'submission_open',
        meetingType,
        forRole,
        recipientRoles,
        meetingId: String(m._id),
        submissionStartDate: m.submissionStartDate,
        submissionDeadline: m.submissionDeadline,
        hasAction: true,
        actionText: 'Submit Now',
      },
    });
  }

  if (eventTypes.includes('submission_closed')) {
    msgs.push({
      title: `Agenda submissions closed: ${m.title}`,
      message: `Agenda submissions for ${m.title} (Meeting ${m.meetingNumber}) are now closed.${getSecMeetingClosedNote(meetingType)}`,
      type: 'MEETING_ANNOUNCEMENT',
      metadata: {
        category: 'submission_closed',
        meetingType,
        forRole,
        recipientRoles,
        meetingId: String(m._id),
      },
    });
  }

  if (eventTypes.includes('deadline')) {
    msgs.push({
      title: `Submission deadline updated: ${m.title}`,
      message: `Submission deadline for ${m.title} (Meeting ${m.meetingNumber}) is ${formatDateTime(m.submissionDeadline)}.${isSecMeeting(meetingType) ? ' Senators may view this notice; only GS and VP may submit agendas for this SEC meeting.' : ''}`,
      type: 'DEADLINE_REMINDER',
      metadata: {
        category: 'deadline',
        meetingType,
        forRole,
        recipientRoles,
        meetingId: String(m._id),
        deadlineDate: m.submissionDeadline,
      },
    });
  }

  if (eventTypes.includes('meeting')) {
    msgs.push({
      title: `Senate meeting scheduled: ${m.title}`,
      message: `${isSecMeeting(meetingType) ? 'SEC' : 'Senate'} meeting ${m.title} (Meeting ${m.meetingNumber}) is scheduled on ${formatDateOnly(m.meetingDate)} (${meetingDay}) at ${m.meetingTime || 'TBD'} in ${m.venue || 'TBD'}.${getSecMeetingSuffix(meetingType)}`,
      type: 'MEETING_ANNOUNCEMENT',
      metadata: {
        category: 'meeting',
        meetingType,
        forRole,
        recipientRoles,
        meetingId: String(m._id),
        meetingDate: m.meetingDate,
        meetingTime: m.meetingTime,
        venue: m.venue,
      },
    });
  }

  if (eventTypes.includes('announcement')) {
    msgs.push({
      title: `Meeting alert: ${m.title}`,
      message: `New announcement posted for ${m.title} (Meeting ${m.meetingNumber}).`,
      type: 'MEETING_ANNOUNCEMENT',
      metadata: {
        category: 'announcement',
        meetingType,
        forRole,
        recipientRoles,
        meetingId: String(m._id),
        meetingDate: m.meetingDate,
        meetingTime: m.meetingTime,
        venue: m.venue,
      },
    });
  }

  if (eventTypes.includes('meeting_updated')) {
    msgs.push({
      title: `Meeting details updated: ${m.title}`,
      message: `Updated schedule for ${m.title} (Meeting ${m.meetingNumber}): submissions ${formatDateTime(m.submissionStartDate)} – ${formatDateTime(m.submissionDeadline)}; meeting on ${formatDateOnly(m.meetingDate)} at ${m.meetingTime || 'TBD'}, ${m.venue || 'TBD'}.`,
      type: 'MEETING_ANNOUNCEMENT',
      metadata: {
        category: 'meeting_updated',
        meetingType,
        forRole,
        recipientRoles,
        meetingId: String(m._id),
        meetingDate: m.meetingDate,
        meetingTime: m.meetingTime,
        venue: m.venue,
        submissionDeadline: m.submissionDeadline,
      },
    });
  }

  return msgs;
};

const buildPortalLink = (req, senateId) => {
  const clientUrl = (process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0].trim();
  return `${clientUrl}/submit-agenda?meetingId=${senateId}`;
};

export const sendMeetingEventNotifications = async ({
  meeting,
  eventTypes = [],
  req = null,
  customText = '',
}) => {
  if (!meeting?._id || !Array.isArray(eventTypes) || eventTypes.length === 0) {
    return { created: 0 };
  }

  const users = await getMeetingNotificationRecipients(meeting);
  if (!users.length) return { created: 0 };

  const msgs = buildMeetingNotificationMessages(meeting, eventTypes);
  if (!msgs.length) return { created: 0 };

  const senateId = String(meeting._id);
  const portalLink = buildPortalLink(req, senateId);
  const docs = [];

  for (const user of users) {
    for (const msg of msgs) {
      let finalMessage = msg.message;
      if (msg.metadata?.category === 'announcement' && customText?.trim()) {
        finalMessage = customText.trim();
      } else if (customText?.trim()) {
        finalMessage = `${finalMessage}\n\nNote from VP:\n${customText.trim()}`;
      }
      finalMessage = `${finalMessage}\n\nOpen in portal: ${portalLink}`;

      const finalMetadata = { ...msg.metadata };
      if (finalMetadata.hasAction) {
        finalMetadata.actionLink = portalLink;
      }

      docs.push({
        recipient: user._id,
        title: msg.title,
        message: finalMessage,
        type: msg.type,
        relatedEntity: { entityId: meeting._id, entityType: 'SenateMeeting' },
        metadata: finalMetadata,
      });
    }
  }

  if (!docs.length) return { created: 0 };
  const created = await Notification.insertMany(docs);
  return { created: created.length };
};

export const notifyMeetingLifecycle = async (req, meeting, eventTypes, customText = '') => {
  try {
    const plain = meeting.toObject ? meeting.toObject() : meeting;
    return await sendMeetingEventNotifications({
      meeting: plain,
      eventTypes,
      req,
      customText,
    });
  } catch (error) {
    console.error('[notifications] Failed to send meeting notifications:', error.message);
    return { created: 0, error: error.message };
  }
};
