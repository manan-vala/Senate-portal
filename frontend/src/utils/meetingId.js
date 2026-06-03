/** Normalize MongoDB id shapes from API / notification payloads to a string. */
export const normalizeMeetingId = (value) => {
  if (value == null || value === '') return '';
  if (typeof value === 'object') {
    return String(value._id || value.id || value.$oid || '').trim();
  }
  return String(value).trim();
};

export const resolveMeetingIdFromNotification = (notif) => {
  if (!notif) return '';
  const fromEntity =
    notif.relatedEntity?.entityType === 'SenateMeeting'
      ? notif.relatedEntity.entityId
      : null;
  const fromMeta = notif.metadata?.meetingId;
  return normalizeMeetingId(fromEntity || fromMeta);
};

export const isValidObjectId = (id) => /^[a-fA-F0-9]{24}$/.test(String(id || '').trim());
