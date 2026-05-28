import React from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Bell,
  SlidersHorizontal,
  Trash2,
  Megaphone
} from 'lucide-react';

export default function VPNotificationHub() {
  const {
    meetings,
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
    formatDate,
    broadcastMeetingId,
    setBroadcastMeetingId,
    broadcastTarget,
    setBroadcastTarget,
    broadcastRoles,
    setBroadcastRoles,
    broadcastEventTypes,
    setBroadcastEventTypes,
    broadcastCustomText,
    setBroadcastCustomText,
    broadcastLoading,
    broadcastSuccess,
    broadcastError,
    // Meeting override helpers
    broadcastSubStart,
    setBroadcastSubStart,
    broadcastSubEnd,
    setBroadcastSubEnd,
    broadcastMeetingDate,
    setBroadcastMeetingDate,
    broadcastMeetingTime,
    setBroadcastMeetingTime,
    broadcastVenue,
    setBroadcastVenue,
    broadcastApplyChanges,
    setBroadcastApplyChanges,
    broadcastMeetingNumber,
    setBroadcastMeetingNumber,
    handleBroadcastAnnouncement
  } = useOutletContext();
  

  return (
    <div className="vp-dashboard-grid vp-notif-grid" style={{ gap: '24px' }}>
      
      {/* Left Panel: Notifications Registry List */}
      <div className="vp-table-card" style={{ padding: '24px', minHeight: '650px' }}>
        <div className="vp-registry-header" style={{ marginBottom: '20px' }}>
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>System Notifications Hub</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '4px 0 0 0' }}>
              Monitor system alerts and message logs dispatched to your VP profile.
            </p>
          </div>
          {unreadCount > 0 && (
            <button className="vp-btn vp-btn-secondary" style={{ width: 'auto', fontSize: '0.78rem', height: '34px' }} onClick={markAllRead}>
              Mark All as Read
            </button>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px', overflowY: 'auto', maxHeight: '550px' }}>
          {notificationsLoading ? (
            <div className="vp-loading-state">
              <div className="vp-spinner"></div>
              <p>Loading your system alerts...</p>
            </div>
          ) : notifications.length === 0 ? (
            <div className="vp-empty-state">
              <Bell size={40} className="vp-empty-state-icon" />
              <h3>No Notifications Logged</h3>
              <p>Your notification tray is completely clear.</p>
            </div>
          ) : (
            <>
              {notifications.slice(0, visibleNotifCount).map((notif) => {
                const isExpanded = expandedNotifIds.includes(notif._id);
                const messageText = notif.message || '';
                const shouldTruncate = messageText.length > 150;
                const displayText = shouldTruncate && !isExpanded ? `${messageText.slice(0, 150)}...` : messageText;

                return (
                  <div
                    key={notif._id}
                    className={`vp-notif-item ${notif.isRead ? 'read' : 'unread'}`}
                    style={{
                      border: '1px solid var(--card-border)',
                      borderRadius: 'var(--radius-md)',
                      padding: '16px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                      backgroundColor: notif.isRead ? 'var(--white)' : 'rgba(30, 64, 175, 0.02)',
                      boxShadow: notif.isRead ? 'none' : 'var(--shadow-sm)'
                    }}
                    onClick={() => !notif.isRead && markAsRead(notif._id)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <span style={{
                          fontSize: '0.7rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          color: notif.type === 'DEADLINE_REMINDER' ? '#b45309' : '#1e40af',
                          backgroundColor: notif.type === 'DEADLINE_REMINDER' ? '#fef3c7' : '#eff6ff',
                          padding: '2px 8px',
                          borderRadius: '4px'
                        }}>
                          {notif.type?.replace('_', ' ')}
                        </span>
                        {notif.recipient && (
                          <span style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                            To: {notif.recipient.name} ({notif.recipient.role?.toUpperCase()})
                          </span>
                        )}
                      </div>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <button
                          onClick={(e) => handleOpenEditNotif(e, notif)}
                          className="vp-action-btn"
                          title="Edit Notification"
                          style={{ padding: '4px', borderRadius: '4px', color: '#1e40af', background: 'rgba(30, 64, 175, 0.05)' }}
                        >
                          <SlidersHorizontal size={13} />
                        </button>
                        <button
                          onClick={(e) => handleDeleteNotification(e, notif._id)}
                          className="vp-action-btn"
                          title="Delete Notification"
                          style={{ padding: '4px', borderRadius: '4px', color: '#ef4444', background: 'rgba(239, 68, 68, 0.05)' }}
                        >
                          <Trash2 size={13} />
                        </button>
                        <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginLeft: '4px' }}>
                          {formatDate(notif.createdAt)}
                        </span>
                      </div>
                    </div>
                    <h4 style={{ margin: '4px 0 0 0', fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {notif.title}
                    </h4>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: '1.4', whiteSpace: 'pre-wrap' }}>
                      {displayText}
                    </p>
                    {shouldTruncate && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleExpandNotif(notif._id);
                        }}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--primary-blue)',
                          fontSize: '0.74rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          padding: 0,
                          textAlign: 'left',
                          marginTop: '2px',
                          width: 'fit-content'
                        }}
                      >
                        {isExpanded ? 'Show less' : 'Read more'}
                      </button>
                    )}
                  </div>
                );
              })}
              
              {notifications.length > visibleNotifCount && (
                <button
                  className="vp-btn vp-btn-secondary"
                  style={{ width: '100%', fontSize: '0.82rem', marginTop: '8px' }}
                  onClick={() => setVisibleNotifCount(visibleNotifCount + 5)}
                >
                  Load More Notifications
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Right Panel: Broadcast Meeting Alerts Form */}
      <div className="vp-table-card" style={{ padding: '24px', minHeight: '650px' }}>
        <h3 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>Broadcast Senate Alerts</h3>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '4px 0 16px 0' }}>
          Select an active Senate meeting agenda window and dispatch automated broadcasts.
        </p>

        <form onSubmit={handleBroadcastAnnouncement}>
          {broadcastError && (
            <div style={{ backgroundColor: '#fef2f2', border: '1px solid #fee2e2', color: '#b91c1c', padding: '12px', borderRadius: '6px', fontSize: '0.8rem', marginBottom: '16px', fontWeight: 500 }}>
              Error: {broadcastError}
            </div>
          )}

          {broadcastSuccess && (
            <div style={{ backgroundColor: '#f0fdf4', border: '1px solid #dcfce7', color: '#15803d', padding: '12px', borderRadius: '6px', fontSize: '0.8rem', marginBottom: '16px', fontWeight: 600 }}>
              Success! Meeting alerts successfully queued and broadcast to target audience channels.
            </div>
          )}

          {/* Meeting Number input (entered by VP) */}
          <div className="vp-form-group">
            <label>Meeting Number (entered by VP) *</label>
            <input
              type="number"
              className="vp-input"
              value={broadcastMeetingNumber}
              onChange={(e) => setBroadcastMeetingNumber(e.target.value)}
              placeholder="e.g. 2"
              required
            />
            <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '6px' }}>
              Enter the meeting number assigned when creating the meeting (not the internal ID).
            </span>
          </div>

          {/* Target Audience Dropdown */}
          <div className="vp-form-group" style={{ marginTop: '12px' }}>
            <label>Target Audience *</label>
            <select
              className="vp-select"
              value={broadcastTarget}
              onChange={(e) => setBroadcastTarget(e.target.value)}
              required
            >
              <option value="all">Everyone in Senate Portal (All Users)</option>
              <option value="roles">Select Custom User Roles...</option>
            </select>
          </div>

          {/* User role checkboxes if target is 'roles' */}
          {broadcastTarget === 'roles' && (
            <div className="vp-form-group" style={{ padding: '12px', backgroundColor: '#f8fafc', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
              <label style={{ display: 'block', fontSize: '0.74rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '8px', fontWeight: 700 }}>Choose Target Roles *</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={broadcastRoles.includes('senator')}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setBroadcastRoles([...broadcastRoles, 'senator']);
                      } else {
                        setBroadcastRoles(broadcastRoles.filter(r => r !== 'senator'));
                      }
                    }}
                  />
                  Senate Members / Senators
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={broadcastRoles.includes('gs')}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setBroadcastRoles([...broadcastRoles, 'gs']);
                      } else {
                        setBroadcastRoles(broadcastRoles.filter(r => r !== 'gs'));
                      }
                    }}
                  />
                  General Secretaries
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={broadcastRoles.includes('campus_janta')}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setBroadcastRoles([...broadcastRoles, 'campus_janta']);
                      } else {
                        setBroadcastRoles(broadcastRoles.filter(r => r !== 'campus_janta'));
                      }
                    }}
                  />
                  Campus Janta
                </label>
              </div>
            </div>
          )}

          {/* Optional VP Custom Note */}
          <div className="vp-form-group" style={{ marginTop: '12px' }}>
            <label>Additional VP Custom Note (Optional)</label>
            <textarea
              className="vp-input"
              rows={3}
              value={broadcastCustomText}
              onChange={(e) => setBroadcastCustomText(e.target.value)}
              placeholder="Add a custom note (e.g. Please bring hard copies of draft agenda items...)"
              style={{ resize: 'vertical' }}
            />
          </div>

          {/* Optional: Meeting detail overrides (apply to meeting when checked) */}
          <div className="vp-form-group" style={{ marginTop: '12px', backgroundColor: '#fff7ed', padding: '12px', borderRadius: '6px', border: '1px solid #fde68a' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 700 }}>Meeting Details (Optional - apply to meeting when checked)</label>
            <div className="vp-form-row">
              <div className="vp-form-group">
                <label>Submission Opens</label>
                <input type="datetime-local" className="vp-input" value={broadcastSubStart} onChange={(e) => setBroadcastSubStart(e.target.value)} />
              </div>
              <div className="vp-form-group">
                <label>Submission Deadline</label>
                <input type="datetime-local" className="vp-input" value={broadcastSubEnd} onChange={(e) => setBroadcastSubEnd(e.target.value)} />
              </div>
            </div>

            <div className="vp-form-row" style={{ marginTop: '8px' }}>
              <div className="vp-form-group">
                <label>Meeting Date</label>
                <input type="date" className="vp-input" value={broadcastMeetingDate} onChange={(e) => setBroadcastMeetingDate(e.target.value)} />
              </div>
              <div className="vp-form-group">
                <label>Meeting Time</label>
                <input type="text" className="vp-input" value={broadcastMeetingTime} onChange={(e) => setBroadcastMeetingTime(e.target.value)} placeholder="e.g. 05:00 PM" />
              </div>
            </div>

            <div className="vp-form-group" style={{ marginTop: '8px' }}>
              <label>Venue</label>
              <input type="text" className="vp-input" value={broadcastVenue} onChange={(e) => setBroadcastVenue(e.target.value)} placeholder="Students' Activity Centre (SAC)" />
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '10px', cursor: 'pointer' }}>
              <input type="checkbox" checked={broadcastApplyChanges} onChange={(e) => setBroadcastApplyChanges(e.target.checked)} />
              Apply these changes to the meeting record before broadcasting
            </label>
          </div>

          {/* Event types selection */}
          <div className="vp-form-group" style={{ marginTop: '16px', backgroundColor: '#f0fdf4', padding: '12px', borderRadius: '6px', border: '1px solid #dcfce7' }}>
            <label style={{ display: 'block', fontSize: '0.74rem', textTransform: 'uppercase', color: '#15803d', marginBottom: '8px', fontWeight: 700 }}>Select Event Types to Broadcast *</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={broadcastEventTypes.includes('submission_open')}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setBroadcastEventTypes([...broadcastEventTypes, 'submission_open']);
                    } else {
                      setBroadcastEventTypes(broadcastEventTypes.filter(t => t !== 'submission_open'));
                    }
                  }}
                />
                Submissions Open
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={broadcastEventTypes.includes('submission_closed')}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setBroadcastEventTypes([...broadcastEventTypes, 'submission_closed']);
                    } else {
                      setBroadcastEventTypes(broadcastEventTypes.filter(t => t !== 'submission_closed'));
                    }
                  }}
                />
                Submissions Closed
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={broadcastEventTypes.includes('deadline')}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setBroadcastEventTypes([...broadcastEventTypes, 'deadline']);
                    } else {
                      setBroadcastEventTypes(broadcastEventTypes.filter(t => t !== 'deadline'));
                    }
                  }}
                />
                Deadline Warning
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={broadcastEventTypes.includes('meeting')}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setBroadcastEventTypes([...broadcastEventTypes, 'meeting']);
                    } else {
                      setBroadcastEventTypes(broadcastEventTypes.filter(t => t !== 'meeting'));
                    }
                  }}
                />
                Meeting Scheduled
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', cursor: 'pointer', gridColumn: 'span 2' }}>
                <input
                  type="checkbox"
                  checked={broadcastEventTypes.includes('minutes')}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setBroadcastEventTypes([...broadcastEventTypes, 'minutes']);
                    } else {
                      setBroadcastEventTypes(broadcastEventTypes.filter(t => t !== 'minutes'));
                    }
                  }}
                />
                Minutes/MoM Published
              </label>
            </div>
          </div>

          <button
            type="submit"
            className="vp-btn vp-btn-primary"
            disabled={broadcastLoading || broadcastSuccess}
            style={{ marginTop: '16px' }}
          >
            {broadcastLoading ? 'Queuing alerts...' : broadcastSuccess ? 'Dispatched!' : 'Broadcast System Alerts'}
          </button>
        </form>
      </div>
    </div>
  );
}
