export const formatDate = (dateString, options = {}) => {
  if (!dateString) return '';

  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '';

  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...options,
  }).format(date);
};

export const getDayOfWeek = (dateString) => {
  if (!dateString) return '';

  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '';

  return new Intl.DateTimeFormat('en-GB', { weekday: 'long' }).format(date);
};

export const toDateKey = (dateString) => {
  if (!dateString) return '';

  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '';

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

export const buildDateRangeKeys = (startDateString, endDateString) => {
  const startDate = new Date(startDateString);
  const endDate = new Date(endDateString);

  if (
    !startDateString ||
    !endDateString ||
    Number.isNaN(startDate.getTime()) ||
    Number.isNaN(endDate.getTime()) ||
    endDate < startDate
  ) {
    return new Set();
  }

  const keys = new Set();
  const cursor = new Date(startDate);
  cursor.setHours(0, 0, 0, 0);
  endDate.setHours(0, 0, 0, 0);

  while (cursor <= endDate) {
    keys.add(toDateKey(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }

  return keys;
};

export const getCalendarFocusDate = (meeting) => {
  const primaryDate =
    meeting?.meetingDate ||
    meeting?.submissionStartDate ||
    meeting?.submissionDeadline ||
    new Date();

  const date = new Date(primaryDate);
  if (Number.isNaN(date.getTime())) {
    return new Date();
  }

  return new Date(date.getFullYear(), date.getMonth(), 1);
};