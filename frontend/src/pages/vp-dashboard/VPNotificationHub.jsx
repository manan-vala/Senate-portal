import React from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  SlidersHorizontal,
  Trash2,
  CheckCheck,
  Inbox,
  Loader2,
  Users,
} from 'lucide-react';
import {
  formatRelativeTime,
  getCategoryConfig,
  TONE_CLASSES,
  cleanNotificationMessage,
} from '../../utils/notificationDisplay';

const HubNotificationCard = ({
  notif,
  isExpanded,
  onToggleExpand,
  onMarkRead,
  onEdit,
  onDelete,
}) => {
  const category = getCategoryConfig(notif);
  const Icon = category.icon;
  const messageText = cleanNotificationMessage(notif.message);
  const shouldTruncate = messageText.length > 180;
  const displayText =
    shouldTruncate && !isExpanded ? `${messageText.slice(0, 180)}…` : messageText;

  return (
    <article
      className={`vp-hub-notif-card${notif.isRead ? '' : ' vp-hub-notif-card--unread'}`}
      onClick={() => !notif.isRead && onMarkRead(notif._id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && !notif.isRead) onMarkRead(notif._id);
      }}
    >
      <div className={`vp-hub-notif-icon ${TONE_CLASSES[category.tone]}`}>
        <Icon size={18} strokeWidth={2.2} />
      </div>

      <div className="vp-hub-notif-body">
        <div className="vp-hub-notif-header">
          <span className="vp-hub-notif-category">{category.label}</span>
          <div className="vp-hub-notif-toolbar">
            <time className="vp-hub-notif-time" dateTime={notif.createdAt}>
              {formatRelativeTime(notif.createdAt)}
            </time>
            <div className="vp-hub-notif-actions">
              <button
                type="button"
                className="vp-hub-icon-btn vp-hub-icon-btn--edit"
                title="Edit notification"
                onClick={(e) => onEdit(e, notif)}
              >
                <SlidersHorizontal size={14} />
              </button>
              <button
                type="button"
                className="vp-hub-icon-btn vp-hub-icon-btn--delete"
                title="Delete notification"
                onClick={(e) => onDelete(e, notif._id)}
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        </div>

        <h4 className="vp-hub-notif-title">{notif.title}</h4>

        {notif.recipient && (
          <span className="vp-hub-recipient-chip">
            <Users size={12} />
            {notif.recipient.name}
            {notif.recipient.role ? ` · ${String(notif.recipient.role).toUpperCase()}` : ''}
          </span>
        )}

        <p className="vp-hub-notif-message">{displayText}</p>

        {shouldTruncate && (
          <button
            type="button"
            className="vp-hub-read-more"
            onClick={(e) => {
              e.stopPropagation();
              onToggleExpand(notif._id);
            }}
          >
            {isExpanded ? 'Show less' : 'Read more'}
          </button>
        )}
      </div>

      {!notif.isRead && <span className="vp-hub-unread-dot" aria-hidden="true" />}
    </article>
  );
};

export default function VPNotificationHub() {
  const {
    unreadCount,
    notifications,
    notificationsLoading,
    markAllRead,
    markAsRead,
    expandedNotifIds,
    visibleNotifCount,
    setVisibleNotifCount,
    toggleExpandNotif,
    handleOpenEditNotif,
    handleDeleteNotification,
  } = useOutletContext();

  return (
    <div className="vp-hub-page">
      <section className="vp-hub-panel vp-hub-panel--full">
        <div className="vp-hub-panel-head">
          <div>
            <h2 className="vp-hub-panel-title">Inbox &amp; activity log</h2>
            <p className="vp-hub-panel-desc">
              All system notifications dispatched to members. Use Manage Meetings → Notify Members to send new alerts.
            </p>
          </div>
          {unreadCount > 0 && (
            <button type="button" className="vp-hub-btn-secondary" onClick={markAllRead}>
              <CheckCheck size={15} />
              Mark all read
            </button>
          )}
        </div>

        <div className="vp-hub-list">
          {notificationsLoading ? (
            <div className="vp-hub-state">
              <Loader2 size={32} className="vp-hub-spinner" />
              <p>Loading notifications…</p>
            </div>
          ) : notifications.length === 0 ? (
            <div className="vp-hub-state">
              <div className="vp-hub-state-icon">
                <Inbox size={36} />
              </div>
              <h3>No notifications yet</h3>
              <p>Alerts from open meetings and VP actions will appear here.</p>
            </div>
          ) : (
            <>
              {notifications.slice(0, visibleNotifCount).map((notif) => (
                <HubNotificationCard
                  key={notif._id}
                  notif={notif}
                  isExpanded={expandedNotifIds.includes(notif._id)}
                  onToggleExpand={toggleExpandNotif}
                  onMarkRead={markAsRead}
                  onEdit={handleOpenEditNotif}
                  onDelete={handleDeleteNotification}
                />
              ))}
              {notifications.length > visibleNotifCount && (
                <button
                  type="button"
                  className="vp-hub-load-more"
                  onClick={() => setVisibleNotifCount(visibleNotifCount + 5)}
                >
                  Load more ({notifications.length - visibleNotifCount} remaining)
                </button>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
