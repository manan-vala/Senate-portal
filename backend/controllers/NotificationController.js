import mongoose from "mongoose";
import Notification from "../models/Notification.js";
import SenateMeeting from "../models/SenateMeeting.js";
import User from "../models/User.js";
import Minutes from "../models/Minutes.js";
import { resolveRecipientId } from "../utils/notificationRecipient.js";
import {
  fetchPublicNotifications,
  countPublicNotifications,
} from "../utils/publicNotifications.js";
import {
  isSecMeeting,
  normalizeMeetingType,
  getMeetingRecipientRoles,
  getMeetingRecipientRolesLabel,
  getSecMeetingSuffix,
  getSecMeetingClosedNote,
} from "../utils/meetingType.js";

export const listNotifications = async (req, res) => {
  try {
    const { unreadOnly, scope } = req.query;
    let filter = {};
    const recipientId = resolveRecipientId(req.user);
    if (!recipientId) {
      let notifications = await fetchPublicNotifications();
      if (unreadOnly === "true") {
        notifications = notifications.filter((n) => !n.isRead);
      }
      return res.json(notifications);
    }
    // Navbar inbox: each user sees only their notifications. VP hub uses ?scope=all.
    if (req.user.role !== 'vp' || scope !== 'all') {
      filter.recipient = recipientId;
    }
    if (unreadOnly === "true") filter.isRead = false;

    const notifications = await Notification.find(filter)
      .populate('recipient', 'name role email')
      .sort({ createdAt: -1 })
      .lean();
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getUnreadCount = async (req, res) => {
  try {
    const { scope } = req.query;
    let filter = { isRead: false };
    const recipientId = resolveRecipientId(req.user);
    if (!recipientId) {
      return res.json({ unread: await countPublicNotifications() });
    }
    if (req.user.role !== 'vp' || scope !== 'all') {
      filter.recipient = recipientId;
    }
    const count = await Notification.countDocuments(filter);
    res.json({ unread: count });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const markRead = async (req, res) => {
  try {
    const { id } = req.params;
    const notification = await Notification.findById(id);
    if (!notification)
      return res.status(404).json({ message: "Notification not found" });
    if (notification.recipient.toString() !== req.user._id.toString() && req.user.role !== 'vp')
      return res.status(403).json({ message: "Not authorized" });

    await notification.markAsRead();
    res.json({ message: "Marked read" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const markManyRead = async (req, res) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0)
      return res.status(400).json({ message: "ids array required" });

    let filter = { _id: { $in: ids }, isRead: false };
    if (req.user.role !== 'vp') {
      filter.recipient = req.user._id;
    }

    await Notification.updateMany(
      filter,
      { $set: { isRead: true, readAt: new Date() } },
    );

    res.json({ message: "Marked read" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const createNotification = async (req, res) => {
  try {
    const { recipient, title, message, type, relatedEntity } = req.body;
    if (!recipient || !title || !message || !type)
      return res.status(400).json({ message: "Missing fields" });

    const notification = await Notification.send({
      recipient,
      title,
      message,
      type,
      relatedEntity,
    });
    res.status(201).json(notification);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const announceMeetingNotifications = async (req, res) => {
  try {
    const {
      senateId,
      target = "all",
      roles = [],
      recipients = [],
      // supported event types: submission_open, submission_closed, deadline, meeting, minutes
      eventTypes = ["submission_open", "deadline", "meeting"],
      customText,
      // Optional overrides (may be used for message text without persisting)
      submissionStartDate: overrideSubStart,
      submissionDeadline: overrideSubEnd,
      meetingDate: overrideMeetingDate,
      meetingTime: overrideMeetingTime,
      venue: overrideVenue,
      // If true, persist overrides to the meeting record before announcing
      applyChanges = false,
    } = req.body;
    if (!senateId)
      return res.status(400).json({ message: "senateId is required" });

    let meeting = await SenateMeeting.findById(senateId).lean();
    if (!meeting) return res.status(404).json({ message: "Meeting not found" });

    // If applyChanges is requested, persist provided overrides to the meeting
    if (applyChanges) {
      const updatePayload = {};
      if (overrideSubStart) updatePayload.submissionStartDate = new Date(overrideSubStart);
      if (overrideSubEnd) updatePayload.submissionDeadline = new Date(overrideSubEnd);
      if (overrideMeetingDate) updatePayload.meetingDate = new Date(overrideMeetingDate);
      if (overrideMeetingTime) updatePayload.meetingTime = overrideMeetingTime;
      if (overrideVenue) updatePayload.venue = overrideVenue;

      if (Object.keys(updatePayload).length > 0) {
        await SenateMeeting.findByIdAndUpdate(senateId, { $set: updatePayload }, { new: true });
        // reload meeting
        meeting = await SenateMeeting.findById(senateId).lean();
      }
    }

    // Build a working meeting object which prefers overrides for message text (without persisting)
    const m = {
      ...meeting,
      submissionStartDate: overrideSubStart || meeting.submissionStartDate,
      submissionDeadline: overrideSubEnd || meeting.submissionDeadline,
      meetingDate: overrideMeetingDate || meeting.meetingDate,
      meetingTime: overrideMeetingTime || meeting.meetingTime,
      venue: overrideVenue || meeting.venue,
    };

    const meetingType = normalizeMeetingType(m.meetingType);
    const recipientRoles =
      target === 'all'
        ? getMeetingRecipientRoles(meetingType)
        : target === 'roles'
          ? roles
          : [];
    const targetRolesString =
      target === 'all'
        ? getMeetingRecipientRolesLabel(meetingType)
        : target === 'roles'
          ? roles.map((r) => r.toUpperCase()).join(', ')
          : 'Specific Users';

    // Build messages per requested eventTypes
    const msgs = [];
    const meetingDay = m.meetingDate ? new Date(m.meetingDate).toLocaleDateString('en-US', { weekday: 'long' }) : "TBD";
    
    if (eventTypes.includes("submission_open")) {
      msgs.push({
        title: `Agenda submissions open: ${m.title}`,
        message: `Agenda submissions are open from ${m.submissionStartDate ? new Date(m.submissionStartDate).toLocaleString() : 'TBD'} to ${m.submissionDeadline ? new Date(m.submissionDeadline).toLocaleString() : 'TBD'} for ${m.title} (Meeting ${m.meetingNumber})${getSecMeetingSuffix(m.meetingType)}.`,
        type: "MEETING_ANNOUNCEMENT",
        metadata: {
          category: 'submission_open',
          meetingType,
          forRole: targetRolesString,
          recipientRoles,
          meetingId: String(senateId),
          submissionStartDate: m.submissionStartDate,
          submissionDeadline: m.submissionDeadline,
          hasAction: true,
          actionText: 'Submit Now'
        }
      });
    }
    if (eventTypes.includes("submission_closed")) {
      msgs.push({
        title: `Agenda submissions closed: ${m.title}`,
        message: `Agenda submissions for ${m.title} (Meeting ${m.meetingNumber}) are now closed. Thank you for your submissions.${getSecMeetingClosedNote(m.meetingType)}`,
        type: "MEETING_ANNOUNCEMENT",
        metadata: {
          category: 'submission_closed',
          meetingType,
          forRole: targetRolesString,
          recipientRoles,
          meetingId: String(senateId),
        }
      });
    }
    if (eventTypes.includes("deadline")) {
      msgs.push({
        title: `Submission deadline reminder: ${m.title}`,
        message: `Reminder: submission deadline for ${m.title} (Meeting ${m.meetingNumber}) is ${m.submissionDeadline ? new Date(m.submissionDeadline).toLocaleString() : 'TBD'}.${isSecMeeting(m.meetingType) ? ' Senators may view this notice; only GS and VP may submit agendas for this SEC meeting.' : ''}`,
        type: "DEADLINE_REMINDER",
        metadata: {
          category: 'deadline',
          meetingType,
          forRole: targetRolesString,
          recipientRoles,
          meetingId: String(senateId),
          deadlineDate: m.submissionDeadline
        }
      });
    }
    if (eventTypes.includes("meeting")) {
      msgs.push({
        title: `Senate meeting scheduled: ${m.title}`,
        message: `${isSecMeeting(m.meetingType) ? 'SEC' : 'Senate'} meeting ${m.title} (Meeting ${m.meetingNumber}) is scheduled on ${m.meetingDate ? new Date(m.meetingDate).toLocaleDateString() : "TBD"} (${meetingDay}) at ${m.meetingTime || "TBD"} in ${m.venue || 'TBD'}.${getSecMeetingSuffix(m.meetingType)}`,
        type: "MEETING_ANNOUNCEMENT",
        metadata: {
          category: 'meeting',
          meetingType,
          forRole: targetRolesString,
          recipientRoles,
          meetingId: String(senateId),
          meetingDate: m.meetingDate,
          meetingTime: m.meetingTime,
          venue: m.venue
        }
      });
    }
    if (eventTypes.includes("minutes")) {
      // Minutes notification: PDF optional — include link when available, otherwise send placeholder
      const minutes = await Minutes.findOne({ senate: senateId }).lean();
      if (minutes && minutes.pdfUrl) {
        msgs.push({
          title: `Minutes published: ${m.title}`,
          message: `Minutes for ${m.title} (Meeting ${m.meetingNumber}) have been published. View them on the Minutes page.`,
          type: "MEETING_ANNOUNCEMENT",
          minutesId: minutes._id,
          pdfUrl: minutes.pdfUrl,
          metadata: {
            category: 'minutes',
            pdfUrl: minutes.pdfUrl
          }
        });
      } else if (minutes) {
        msgs.push({
          title: `Minutes prepared: ${m.title}`,
          message: `Minutes for ${m.title} (Meeting ${m.meetingNumber}) have been prepared and will be published soon.`,
          type: "MEETING_ANNOUNCEMENT",
          metadata: { category: 'minutes_pending' }
        });
      } else {
        msgs.push({
          title: `Minutes pending: ${m.title}`,
          message: `Minutes for ${m.title} (Meeting ${m.meetingNumber}) will be published soon.`,
          type: "MEETING_ANNOUNCEMENT",
          metadata: { category: 'minutes_pending' }
        });
      }
    }

    // Determine recipients
    let users = [];
    if (target === "all") {
      users = await User.find({ isActive: true }).select("_id").lean();
    } else if (target === "roles") {
      if (!Array.isArray(roles) || roles.length === 0)
        return res
          .status(400)
          .json({ message: "roles array required when target=roles" });
      users = await User.find({ role: { $in: roles }, isActive: true })
          .select("_id")
          .lean();
    } else if (target === "users") {
      if (!Array.isArray(recipients) || recipients.length === 0)
        return res
          .status(400)
          .json({ message: "recipients array required when target=users" });
      users = recipients.map((id) => ({ _id: id }));
    } else {
      return res.status(400).json({ message: "Invalid target" });
    }

    if (!users || users.length === 0)
      return res.status(400).json({ message: "No recipients found" });

    // Client base URL for links
    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';

    // Build notifications
    const docs = [];
    for (const u of users) {
      for (const m of msgs) {
        const rel = m.minutesId
          ? { entityId: m.minutesId, entityType: "Minutes" }
          : { entityId: senateId, entityType: "SenateMeeting" };
        // Append a login link that initiates Microsoft auth and then redirects back to client submit page
        // Build backend base url from request host so the auth route is reachable
        const backendBase = (req && req.protocol && req.get) ? `${req.protocol}://${req.get('host')}` : (process.env.SERVER_URL || 'http://localhost:5000');
        const clientRedirectPath = `/submit-agenda?meetingId=${senateId}`;
        const authLink = `${backendBase}/auth/microsoft?redirect=${encodeURIComponent(clientRedirectPath)}`;
        
        let finalMessage = m.message;
        if (customText && customText.trim()) {
          finalMessage = `${finalMessage}\n\nNote from VP:\n${customText.trim()}`;
        }

        // Attach action link to metadata if there is an action
        const finalMetadata = { ...m.metadata };
        if (finalMetadata.hasAction) {
          finalMetadata.actionLink = authLink;
        }

        docs.push({
          recipient: u._id,
          title: m.title,
          message: `${finalMessage}\n\nOpen in portal: ${authLink}`,
          type: m.type,
          relatedEntity: rel,
          metadata: finalMetadata
        });
      }
    }

    const created = await Notification.insertMany(docs);
    res.status(201).json({ created: created.length });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateNotification = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, message, type, relatedEntity } = req.body;

    const notification = await Notification.findById(id);
    if (!notification)
      return res.status(404).json({ message: 'Notification not found' });

    // Update allowed fields
    if (title) notification.title = title;
    if (message) notification.message = message;
    if (type) notification.type = type;
    if (relatedEntity) notification.relatedEntity = relatedEntity;

    await notification.save();
    res.json({ message: 'Notification updated', notification });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;
    const notification = await Notification.findByIdAndDelete(id);
    if (!notification)
      return res.status(404).json({ message: 'Notification not found' });

    res.json({ message: 'Notification deleted' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export default {
  listNotifications,
  getUnreadCount,
  markRead,
  markManyRead,
  createNotification,
  announceMeetingNotifications,
  updateNotification,
  deleteNotification,
};
