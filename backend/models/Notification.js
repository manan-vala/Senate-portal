import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true // Optimized for fetching a specific user's inbox
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  message: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['DEADLINE_REMINDER', 'AGENDA_STATUS', 'CAMPUS_ISSUE_RESPONSE', 'MEETING_ANNOUNCEMENT', 'GENERAL'],
    required: true
  },
  // Dynamic reference to link the notification to its origin entity
  relatedEntity: {
    entityId: { type: mongoose.Schema.Types.ObjectId, refPath: 'relatedEntity.entityType' },
      entityType: {
        type: String,
        enum: ['SenateMeeting', 'Agenda', 'CampusIssue', 'Minutes']
      }
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  isRead: {
    type: Boolean,
    default: false
  },
  readAt: {
    type: Date,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 2592000 // Automatically delete notifications after 30 days (in seconds)
  }
});

// Indexes for common queries
notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ 'relatedEntity.entityType': 1, 'relatedEntity.entityId': 1 });

// Instance helper: mark a notification as read
notificationSchema.methods.markAsRead = async function markAsRead() {
  if (this.isRead) return this;
  this.isRead = true;
  this.readAt = new Date();
  return this.save();
};

// Static helper: create/send a notification
notificationSchema.statics.send = function sendNotification({ recipient, title, message, type, relatedEntity = {}, metadata = {} }) {
  return this.create({ recipient, title, message, type, relatedEntity, metadata });
};

export default mongoose.models.Notification || mongoose.model('Notification', notificationSchema);