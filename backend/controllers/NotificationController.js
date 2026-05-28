import Notification from "../models/Notification.js";
import SenateMeeting from "../models/SenateMeeting.js";
import User from "../models/User.js";
import Minutes from "../models/Minutes.js";

export const listNotifications = async (req, res) => {
  try {
    const { unreadOnly } = req.query;
    let filter = {};
    if (req.user.role !== 'vp') {
      filter.recipient = req.user._id;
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
    let filter = { isRead: false };
    if (req.user.role !== 'vp') {
      filter.recipient = req.user._id;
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
    } = req.body;
    if (!senateId)
      return res.status(400).json({ message: "senateId is required" });

    const meeting = await SenateMeeting.findById(senateId).lean();
    if (!meeting) return res.status(404).json({ message: "Meeting not found" });

    // Build messages per requested eventTypes
    const msgs = [];
    if (eventTypes.includes("submission_open")) {
      msgs.push({
        title: `Agenda submissions open: ${meeting.title}`,
        message: `Agenda submissions are open from ${new Date(meeting.submissionStartDate).toLocaleString()} to ${new Date(meeting.submissionDeadline).toLocaleString()} for ${meeting.title} (Meeting ${meeting.meetingNumber})${meeting.meetingType === 'vp_gs' ? ' [VP and GS only]' : ''}.`,
        type: "MEETING_ANNOUNCEMENT",
      });
    }
    if (eventTypes.includes("submission_closed")) {
      msgs.push({
        title: `Agenda submissions closed: ${meeting.title}`,
        message: `Agenda submissions for ${meeting.title} (Meeting ${meeting.meetingNumber}) are now closed. Thank you for your submissions.${meeting.meetingType === 'vp_gs' ? ' This was a VP and GS only meeting.' : ''}`,
        type: "MEETING_ANNOUNCEMENT",
      });
    }
    if (eventTypes.includes("deadline")) {
      msgs.push({
        title: `Submission deadline reminder: ${meeting.title}`,
        message: `Reminder: submission deadline for ${meeting.title} (Meeting ${meeting.meetingNumber}) is ${new Date(meeting.submissionDeadline).toLocaleString()}.${meeting.meetingType === 'vp_gs' ? ' Senators may view the notification but cannot submit agendas for this meeting.' : ''}`,
        type: "DEADLINE_REMINDER",
      });
    }
    if (eventTypes.includes("meeting")) {
      msgs.push({
        title: `Senate meeting scheduled: ${meeting.title}`,
        message: `Senate meeting ${meeting.title} (Meeting ${meeting.meetingNumber}) is scheduled on ${meeting.meetingDate ? new Date(meeting.meetingDate).toLocaleString() : "TBD"} at ${meeting.meetingTime || "TBD"} in ${meeting.venue}.${meeting.meetingType === 'vp_gs' ? ' This is a VP and GS only meeting.' : ' Senate may participate in this meeting.'}`,
        type: "MEETING_ANNOUNCEMENT",
      });
    }
    if (eventTypes.includes("minutes")) {
      // Minutes notification: PDF optional — include link when available, otherwise send placeholder
      const minutes = await Minutes.findOne({ senate: senateId }).lean();
      if (minutes && minutes.pdfUrl) {
        msgs.push({
          title: `Minutes published: ${meeting.title}`,
          message: `Minutes for ${meeting.title} (Meeting ${meeting.meetingNumber}) have been published. Download PDF: ${minutes.pdfUrl}`,
          type: "MEETING_ANNOUNCEMENT",
          minutesId: minutes._id,
          pdfUrl: minutes.pdfUrl,
        });
      } else if (minutes) {
        msgs.push({
          title: `Minutes prepared: ${meeting.title}`,
          message: `Minutes for ${meeting.title} (Meeting ${meeting.meetingNumber}) have been prepared and will be published soon.`,
          type: "MEETING_ANNOUNCEMENT",
        });
      } else {
        msgs.push({
          title: `Minutes pending: ${meeting.title}`,
          message: `Minutes for ${meeting.title} (Meeting ${meeting.meetingNumber}) will be published soon.`,
          type: "MEETING_ANNOUNCEMENT",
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
        // Append a login link containing the meeting id so recipients can open the client and be routed
        const link = `${clientUrl}/login?meetingId=${senateId}`;
        
        let finalMessage = m.message;
        if (customText && customText.trim()) {
          finalMessage = `${finalMessage}\n\nNote from VP:\n${customText.trim()}`;
        }

        docs.push({
          recipient: u._id,
          title: m.title,
          message: `${finalMessage}\n\nOpen in portal: ${link}`,
          type: m.type,
          relatedEntity: rel,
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
