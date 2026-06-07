import {
  Bell,
  FileText,
  AlertCircle,
  Calendar,
  BookOpen,
  Megaphone,
} from 'lucide-react';

export const formatRelativeTime = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    hour12: true,
  }).format(date);
};

export const CATEGORY_CONFIG = {
  announcement: { icon: Megaphone, tone: 'amber', label: 'Meeting alert' },
  submission_open: { icon: FileText, tone: 'blue', label: 'Submissions open' },
  submission_closed: { icon: FileText, tone: 'slate', label: 'Submissions closed' },
  deadline: { icon: AlertCircle, tone: 'amber', label: 'Deadline reminder' },
  meeting: { icon: Calendar, tone: 'emerald', label: 'Meeting scheduled' },
  meeting_updated: { icon: Calendar, tone: 'blue', label: 'Meeting updated' },
  minutes: { icon: BookOpen, tone: 'indigo', label: 'Minutes published' },
  minutes_pending: { icon: BookOpen, tone: 'indigo', label: 'Minutes update' },
};

export const TONE_CLASSES = {
  blue: 'vp-hub-tone-blue',
  slate: 'vp-hub-tone-slate',
  amber: 'vp-hub-tone-amber',
  emerald: 'vp-hub-tone-emerald',
  indigo: 'vp-hub-tone-indigo',
  navy: 'vp-hub-tone-navy',
};

const TYPE_FALLBACK = {
  DEADLINE_REMINDER: 'deadline',
  MEETING_ANNOUNCEMENT: 'meeting',
};

export const getCategoryConfig = (notif) => {
  const category = notif?.metadata?.category || TYPE_FALLBACK[notif?.type];
  return CATEGORY_CONFIG[category] || { icon: Bell, tone: 'navy', label: 'Notification' };
};

export const cleanNotificationMessage = (message) =>
  (message || '').split('\n\nOpen in portal:')[0].trim();
