import Notification from '../models/Notification.js';

const PUBLIC_TYPES = ['MEETING_ANNOUNCEMENT', 'DEADLINE_REMINDER'];

/** Latest unique meeting/system alerts for visitors without a login session. */
export const fetchPublicNotifications = async (limit = 30) =>
  Notification.aggregate([
    { $match: { type: { $in: PUBLIC_TYPES } } },
    { $sort: { createdAt: -1 } },
    {
      $group: {
        _id: {
          meetingId: '$metadata.meetingId',
          category: '$metadata.category',
          title: '$title',
        },
        notification: { $first: '$$ROOT' },
      },
    },
    { $replaceRoot: { newRoot: '$notification' } },
    { $sort: { createdAt: -1 } },
    { $limit: limit },
  ]);

export const countPublicNotifications = async () => {
  const items = await fetchPublicNotifications(100);
  return items.length;
};
