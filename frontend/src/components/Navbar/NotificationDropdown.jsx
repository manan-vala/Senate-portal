import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { resolveMeetingIdFromNotification } from '../../utils/meetingId';
import {
  Bell,
  X,
  Clock,
  Calendar,
  MapPin,
  FileText,
  AlertCircle,
  BookOpen,
  CheckCheck,
  Loader2,
  Inbox,
  Users,
} from 'lucide-react';

const formatRelativeTime = (dateString) => {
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

const formatDate = (dateString) => {
  if (!dateString) return 'TBD';
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const CATEGORY_CONFIG = {
  submission_open: { icon: FileText, tone: 'blue', label: 'Submissions open' },
  submission_closed: { icon: FileText, tone: 'slate', label: 'Submissions closed' },
  deadline: { icon: AlertCircle, tone: 'amber', label: 'Deadline reminder' },
  meeting: { icon: Calendar, tone: 'emerald', label: 'Meeting scheduled' },
  meeting_updated: { icon: Calendar, tone: 'blue', label: 'Meeting updated' },
  minutes: { icon: BookOpen, tone: 'indigo', label: 'Minutes published' },
  minutes_pending: { icon: BookOpen, tone: 'indigo', label: 'Minutes update' },
};

const TONE_CLASSES = {
  blue: 'bg-gradient-to-br from-blue-600 to-blue-700',
  slate: 'bg-gradient-to-br from-slate-500 to-slate-600',
  amber: 'bg-gradient-to-br from-amber-500 to-amber-600',
  emerald: 'bg-gradient-to-br from-emerald-500 to-emerald-600',
  indigo: 'bg-gradient-to-br from-indigo-500 to-indigo-600',
  navy: 'bg-gradient-to-br from-[#030F26] to-[#1e3a5f]',
};

const META_PANEL =
  'mt-2.5 flex flex-col gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2.5';

const META_ROW = 'flex items-center gap-2 text-xs font-medium text-slate-700';

const getCategoryConfig = (category) =>
  CATEGORY_CONFIG[category] || { icon: Bell, tone: 'navy', label: 'Notification' };

const RoleChip = ({ label }) => (
  <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-indigo-100 px-2.5 py-1 text-xs font-semibold text-indigo-800">
    <Users size={12} />
    {label}
  </span>
);

const MetadataPanel = ({ notif, onSubmitNow }) => {
  const navigate = useNavigate();
  const { metadata } = notif;
  if (!metadata?.category) return null;

  const meetingId = resolveMeetingIdFromNotification(notif);

  if (metadata.category === 'submission_open') {
    return (
      <div className={META_PANEL}>
        {metadata.forRole && <RoleChip label={metadata.forRole} />}
        {metadata.hasAction && (
          <button
            type="button"
            className="self-start rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
            onClick={(e) => {
              e.stopPropagation();
              if (onSubmitNow) {
                onSubmitNow(notif, meetingId);
              } else {
                navigate(
                  meetingId
                    ? `/submit-agenda?meetingId=${encodeURIComponent(meetingId)}`
                    : '/submit-agenda',
                );
              }
            }}
          >
            {metadata.actionText || 'Submit Now'}
          </button>
        )}
      </div>
    );
  }

  if (metadata.category === 'meeting' || metadata.category === 'meeting_updated') {
    return (
      <div className={META_PANEL}>
        {metadata.forRole && <RoleChip label={metadata.forRole} />}
        <div className={META_ROW}>
          <Calendar size={14} className="shrink-0 text-slate-500" />
          <span>{formatDate(metadata.meetingDate)}</span>
        </div>
        <div className={META_ROW}>
          <Clock size={14} className="shrink-0 text-slate-500" />
          <span>{metadata.meetingTime || 'TBD'}</span>
        </div>
        <div className={META_ROW}>
          <MapPin size={14} className="shrink-0 text-slate-500" />
          <span>{metadata.venue || 'TBD'}</span>
        </div>
      </div>
    );
  }

  if (metadata.category === 'deadline') {
    return (
      <div className={META_PANEL}>
        <div className={META_ROW}>
          <AlertCircle size={14} className="shrink-0 text-slate-500" />
          <span>Due {formatDate(metadata.deadlineDate)}</span>
        </div>
        {metadata.forRole && <RoleChip label={metadata.forRole} />}
      </div>
    );
  }

  if (metadata.category === 'submission_closed') {
    return (
      <div className={META_PANEL}>
        {metadata.forRole && <RoleChip label={metadata.forRole} />}
      </div>
    );
  }

  if (metadata.forRole) {
    return (
      <div className={META_PANEL}>
        <RoleChip label={metadata.forRole} />
      </div>
    );
  }

  return null;
};

const NotificationItem = ({ notif, onRead, onDelete, onSubmitNow, showRecipient }) => {
  const category = getCategoryConfig(notif.metadata?.category);
  const Icon = category.icon;

  return (
    <article
      className={`group relative flex cursor-pointer gap-3 rounded-xl border border-slate-200 bg-white py-3.5 pl-3.5 pr-10 transition-all hover:border-slate-300 hover:shadow-md ${
        notif.isRead
          ? 'opacity-90'
          : 'border-l-[3px] border-l-blue-600 bg-gradient-to-r from-blue-50 to-white'
      }`}
      onClick={() => !notif.isRead && onRead(notif._id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && !notif.isRead) onRead(notif._id);
      }}
    >
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] text-white ${TONE_CLASSES[category.tone]}`}
      >
        <Icon size={18} strokeWidth={2.2} />
      </div>

      <div className="min-w-0 flex-1">
        <div className="mb-1 flex items-center justify-between gap-2">
          <span className="text-[0.7rem] font-bold uppercase tracking-wider text-slate-500">
            {category.label}
          </span>
          <time className="shrink-0 text-[0.72rem] text-slate-400" dateTime={notif.createdAt}>
            {formatRelativeTime(notif.createdAt)}
          </time>
        </div>
        <h4 className="mb-1 text-[0.92rem] font-bold leading-snug text-slate-900">{notif.title}</h4>
        {showRecipient && notif.recipient && (
          <span className="mb-1 inline-flex w-fit items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[0.68rem] font-semibold text-indigo-800">
            <Users size={11} />
            {notif.recipient.name}
            {notif.recipient.role ? ` · ${String(notif.recipient.role).toUpperCase()}` : ''}
          </span>
        )}
        <p className="line-clamp-3 text-[0.82rem] leading-relaxed text-slate-600">
          {notif.message?.split('\n\nOpen in portal:')[0] || notif.message}
        </p>
        <MetadataPanel notif={notif} onSubmitNow={onSubmitNow} />
      </div>

      <button
        type="button"
        className="absolute right-2.5 top-2.5 flex h-[26px] w-[26px] items-center justify-center rounded-lg border-none bg-transparent text-slate-400 opacity-0 transition-all group-hover:opacity-100 hover:bg-red-50 hover:text-red-600 focus-visible:opacity-100"
        aria-label="Dismiss notification"
        onClick={(e) => {
          e.stopPropagation();
          onDelete(notif._id);
        }}
      >
        <X size={15} strokeWidth={2.5} />
      </button>

      {!notif.isRead && (
        <span
          className="absolute bottom-3.5 right-3.5 h-2 w-2 rounded-full bg-blue-600 shadow-[0_0_0_3px_rgba(37,99,235,0.2)]"
          aria-hidden="true"
        />
      )}
    </article>
  );
};

const StatePanel = ({ children, className = '' }) => (
  <div
    className={`flex flex-col items-center justify-center gap-2.5 px-6 py-10 text-center text-slate-500 ${className}`}
  >
    {children}
  </div>
);

export default function NotificationDropdown({
  isOpen,
  notifications,
  unreadCount,
  loading,
  error,
  title = 'Notifications',
  subtitle,
  headerActions = null,
  showRecipient = false,
  footerLeftLabel = 'Back to home',
  placement = 'navbar',
  onMarkAllRead,
  onMarkRead,
  onDelete,
  onRetry,
  onGoHome,
  onSubmitNow,
}) {
  const hasUnread = unreadCount > 0;
  const [usePortal, setUsePortal] = useState(false);

  useEffect(() => {
    const breakpoint = placement === 'vp' ? '(max-width: 768px)' : '(max-width: 1023px)';
    const mq = window.matchMedia(breakpoint);
    const update = () => setUsePortal(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [placement]);

  if (!isOpen) return null;

  const panelBase =
    'flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white text-slate-800 shadow-[0_24px_48px_-12px_rgba(3,15,38,0.28),0_8px_20px_-8px_rgba(3,15,38,0.12)] transition-all duration-200 ease-out';

  const panelClassName = usePortal
    ? `fixed inset-x-4 bottom-4 z-[250] mx-auto max-h-[min(70dvh,520px)] w-full max-w-lg ${panelBase} max-sm:inset-x-3`
    : placement === 'vp'
      ? `absolute top-[calc(100%+12px)] right-0 z-[1100] w-[min(420px,calc(100vw-2.5rem))] origin-top-right ${panelBase}`
      : `absolute top-[calc(100%+10px)] right-0 z-[201] w-[min(420px,calc(100vw-2rem))] origin-top-right ${panelBase}`;

  const panel = (
    <div
      className={panelClassName}
      role="dialog"
      aria-label="Notifications"
    >
      {placement === 'navbar' && (
        <div className="pointer-events-none absolute -top-[6px] right-7 hidden h-3 w-3 rotate-45 border-l border-t border-slate-200/80 bg-[#030F26] lg:block" />
      )}

      <header className="flex items-center justify-between gap-3 bg-gradient-to-br from-[#030F26] to-[#0f2744] px-[18px] py-4 text-white">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10">
            <Bell size={18} />
          </div>
          <div>
            <h3 className="m-0 text-[1.05rem] font-bold tracking-tight">{title}</h3>
            <p className="mt-0.5 text-[0.78rem] text-slate-300">
              {subtitle
                ?? (hasUnread
                  ? `${unreadCount} unread update${unreadCount === 1 ? '' : 's'}`
                  : 'You are all caught up')}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {headerActions}
          {hasUnread && (
            <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-red-500 px-2 text-xs font-bold shadow-[0_0_0_3px_rgba(239,68,68,0.25)]">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </div>
      </header>

      <div className="max-h-[min(420px,55vh)] overflow-y-auto bg-slate-100">
        {loading ? (
          <StatePanel>
            <Loader2 size={28} className="animate-spin text-blue-600" />
            <p className="text-sm">Loading notifications…</p>
          </StatePanel>
        ) : error ? (
          <StatePanel>
            <AlertCircle size={32} className="text-red-500" />
            <p className="max-w-[260px] text-sm leading-relaxed">{error}</p>
            <button
              type="button"
              className="mt-1 rounded-lg bg-[#030F26] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0f2744]"
              onClick={onRetry}
            >
              Try again
            </button>
          </StatePanel>
        ) : notifications?.length > 0 ? (
          <div className="flex flex-col gap-2.5 p-3">
            {notifications.map((notif) => (
              <NotificationItem
                key={notif._id}
                notif={notif}
                onRead={onMarkRead}
                onDelete={onDelete}
                onSubmitNow={onSubmitNow}
                showRecipient={showRecipient}
              />
            ))}
          </div>
        ) : (
          <StatePanel>
            <div className="mb-1 flex h-16 w-16 items-center justify-center rounded-full bg-slate-200 text-slate-500">
              <Inbox size={32} />
            </div>
            <h4 className="m-0 text-base font-bold text-slate-900">All clear</h4>
            <p className="m-0 max-w-[260px] text-sm leading-relaxed">
              No notifications yet. Senate updates will show up here.
            </p>
          </StatePanel>
        )}
      </div>

      <footer className="flex items-center justify-between gap-3 border-t border-slate-200 bg-white px-4 py-3">
        <button
          type="button"
          className="border-none bg-transparent p-0 text-sm font-semibold text-slate-500 transition-colors hover:text-slate-900"
          onClick={onGoHome}
        >
          {footerLeftLabel}
        </button>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-lg border-none bg-[#030F26] px-3.5 py-2 text-[0.82rem] font-semibold text-white transition-colors hover:bg-[#0f2744] disabled:cursor-not-allowed disabled:opacity-45"
          disabled={!hasUnread || loading}
          onClick={(e) => {
            e.stopPropagation();
            onMarkAllRead();
          }}
        >
          <CheckCheck size={15} />
          Mark all read
        </button>
      </footer>
    </div>
  );

  return usePortal ? createPortal(panel, document.body) : panel;
}
