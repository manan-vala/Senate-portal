import React from 'react';
import {
  getMeetingTypeLabel,
  getMeetingTypeDescription,
  normalizeMeetingType,
} from '../../utils/meetingType';
import { useOutletContext } from 'react-router-dom';
import {
  Calendar,
  Clock,
  Plus,
  SlidersHorizontal,
  Trash2,
  Megaphone,
  CheckCircle2,
  Lock,
  Bell,
} from 'lucide-react';

export default function VPManageMeetings() {
  const {
    meetings,
    meetingsLoading,
    meetingsError,
    refetchMeetings,
    openSubmissions,
    notifyMeetingMembers,
    closeSubmissions,
    refetchNotifications,
    scheduleMeeting,
    deleteMeeting,
    formatDate,
    setIsCreateModalOpen,
    setEditingMeeting,
    setEditSubDeadline,
    setEditMeetingDate,
    setEditMeetingTime,
    setEditVenue,
    setEditMeetingType,
    setIsEditMeetingModalOpen,
    setSelectedMeeting,
    setIsAnnounceModalOpen,
  } = useOutletContext();

  const runLifecycle = async (action, meetingId) => {
    try {
      await action(meetingId);
      if (refetchNotifications) refetchNotifications();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="vp-table-card" style={{ padding: '24px' }}>
      
      {/* Header with Title and Create CTA */}
      <div className="vp-registry-header">
        <div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
            Senate Meetings Registry
          </h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '4px 0 0 0' }}>
            Monitor, create, delete, and control the lifecycle status of Senate meetings.
          </p>
        </div>
        <button className="vp-btn vp-btn-primary" onClick={() => setIsCreateModalOpen(true)}>
          <Plus size={16} /> Create New Meeting
        </button>
      </div>

      {/* Loader, Errors, Empty States, and Main Registry list */}
      {meetingsLoading ? (
        <div className="vp-loading-state">
          <div className="vp-spinner"></div>
          <p>Loading Senate meetings from database...</p>
        </div>
      ) : meetingsError ? (
        <div className="vp-loading-state" style={{ color: '#ef4444' }}>
          <p>Error: {meetingsError}</p>
          <button className="vp-btn vp-btn-primary" style={{ width: 'auto' }} onClick={() => refetchMeetings()}>
            Retry Connection
          </button>
        </div>
      ) : meetings.length === 0 ? (
        <div className="vp-empty-state">
          <Calendar size={40} className="vp-empty-state-icon" />
          <h3>No Meetings Scheduled</h3>
          <p>Create a draft meeting using the button in the top right to get started.</p>
        </div>
      ) : (
        <div className="vp-table-container">
          <table className="vp-table">
            <thead>
              <tr>
                <th>Mtg No. / Title</th>
                <th>Type</th>
                <th>Submission Deadline</th>
                <th>Schedule Details</th>
                <th>Status</th>
                <th>Announcements</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {meetings.map((meeting) => (
                <tr key={meeting._id}>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span className="vp-agenda-id" style={{ width: 'fit-content', marginBottom: '4px' }}>
                        Meeting #{meeting.meetingNumber}
                      </span>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{meeting.title}</span>
                    </div>
                  </td>
                  <td>
                    <span className="vp-agenda-board">
                      {getMeetingTypeLabel(meeting.meetingType)} — {getMeetingTypeDescription(meeting.meetingType)}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', fontSize: '0.8rem' }}>
                      <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>
                        Opens: {formatDate(meeting.submissionStartDate)}
                      </span>
                      <span style={{ color: '#dc2626', fontWeight: 500, marginTop: '2px' }}>
                        Closes: {formatDate(meeting.submissionDeadline)}
                      </span>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', fontSize: '0.8rem' }}>
                      <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>
                        {meeting.meetingDate ? formatDate(meeting.meetingDate) : 'TBD'} at {meeting.meetingTime || '05:00 PM'}
                      </span>
                      <span style={{ color: 'var(--text-muted)', marginTop: '2px' }}>
                        {meeting.venue}
                      </span>
                    </div>
                  </td>
                  <td>
                    <span className={`vp-status-badge ${meeting.status}`}>
                      {meeting.status}
                    </span>
                  </td>
                  <td>
                    <span className="vp-tab-count" style={{ display: 'inline-block' }}>
                      {meeting.announcements ? meeting.announcements.length : 0} announcements
                    </span>
                  </td>
                  <td>
                    <div className="vp-meeting-actions-cell">
                      {/* DRAFT meetings actions */}
                      {meeting.status === 'draft' && (
                        <>
                          <button
                            className="vp-meeting-action-btn vp-meeting-action-btn-open"
                            onClick={() => runLifecycle(openSubmissions, meeting._id)}
                            title="Open submission window"
                          >
                            <Clock size={12} /> Open Submissions
                          </button>
                          <button
                            className="vp-meeting-action-btn"
                            style={{ backgroundColor: '#4b5563', color: '#fff' }}
                            onClick={() => {
                              setEditingMeeting(meeting);
                              setEditSubDeadline(meeting.submissionDeadline ? new Date(meeting.submissionDeadline).toISOString().slice(0, 16) : '');
                              setEditMeetingDate(meeting.meetingDate ? new Date(meeting.meetingDate).toISOString().slice(0, 10) : '');
                              setEditMeetingTime(meeting.meetingTime || '05:00 PM');
                              setEditVenue(meeting.venue || '');
                              setEditMeetingType(normalizeMeetingType(meeting.meetingType));
                              setIsEditMeetingModalOpen(true);
                            }}
                            title="Extend submissions deadline / edit schedule"
                          >
                            <SlidersHorizontal size={12} /> Edit Details
                          </button>
                          <button
                            className="vp-action-btn"
                            onClick={() => deleteMeeting(meeting._id)}
                            title="Permanently Delete Draft Meeting"
                            style={{ padding: '6px', backgroundColor: 'rgba(239, 68, 68, 0.08)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.2)' }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </>
                      )}

                      {/* OPEN meetings actions */}
                      {meeting.status === 'open' && (
                        <>
                          <button
                            className="vp-meeting-action-btn"
                            style={{ backgroundColor: '#1e40af', color: '#fff' }}
                            onClick={async () => {
                              try {
                                await notifyMeetingMembers(meeting._id);
                                if (refetchNotifications) refetchNotifications();
                                alert('Submission notifications sent to members.');
                              } catch (err) {
                                alert(err.message || 'Failed to send notifications.');
                              }
                            }}
                            title="Send or resend navbar notifications for open submissions"
                          >
                            <Bell size={12} /> Notify Members
                          </button>
                          <button
                            className="vp-meeting-action-btn vp-meeting-action-btn-close"
                            onClick={() => runLifecycle(closeSubmissions, meeting._id)}
                            title="Lock agendas submissions window"
                          >
                            <Lock size={12} /> Lock Submissions
                          </button>
                          <button
                            className="vp-meeting-action-btn vp-meeting-action-btn-announce"
                            onClick={() => {
                              setSelectedMeeting(meeting);
                              setIsAnnounceModalOpen(true);
                            }}
                            title="Broadcast alert alerts to GS / Senate members"
                          >
                            <Megaphone size={12} /> Post Alerts
                          </button>
                          <button
                            className="vp-meeting-action-btn"
                            style={{ backgroundColor: '#4b5563', color: '#fff' }}
                            onClick={() => {
                              setEditingMeeting(meeting);
                              setEditSubDeadline(meeting.submissionDeadline ? new Date(meeting.submissionDeadline).toISOString().slice(0, 16) : '');
                              setEditMeetingDate(meeting.meetingDate ? new Date(meeting.meetingDate).toISOString().slice(0, 10) : '');
                              setEditMeetingTime(meeting.meetingTime || '05:00 PM');
                              setEditVenue(meeting.venue || '');
                              setEditMeetingType(normalizeMeetingType(meeting.meetingType));
                              setIsEditMeetingModalOpen(true);
                            }}
                            title="Extend submissions deadline / edit schedule"
                          >
                            <SlidersHorizontal size={12} /> Extend Deadline
                          </button>
                        </>
                      )}

                      {/* REVIEW meetings actions */}
                      {meeting.status === 'review' && (
                        <>
                          <button
                            className="vp-meeting-action-btn vp-meeting-action-btn-schedule"
                            onClick={() => runLifecycle(scheduleMeeting, meeting._id)}
                            title="Confirm final details and schedule"
                          >
                            <CheckCircle2 size={12} /> Confirm Schedule
                          </button>
                          <button
                            className="vp-meeting-action-btn"
                            style={{ backgroundColor: '#4b5563', color: '#fff' }}
                            onClick={() => {
                              setEditingMeeting(meeting);
                              setEditSubDeadline(meeting.submissionDeadline ? new Date(meeting.submissionDeadline).toISOString().slice(0, 16) : '');
                              setEditMeetingDate(meeting.meetingDate ? new Date(meeting.meetingDate).toISOString().slice(0, 10) : '');
                              setEditMeetingTime(meeting.meetingTime || '05:00 PM');
                              setEditVenue(meeting.venue || '');
                              setEditMeetingType(normalizeMeetingType(meeting.meetingType));
                              setIsEditMeetingModalOpen(true);
                            }}
                            title="Reschedule / Edit details"
                          >
                            <SlidersHorizontal size={12} /> Reschedule
                          </button>
                        </>
                      )}

                      {/* SCHEDULED meetings actions */}
                      {meeting.status === 'scheduled' && (
                        <>
                          <button
                            className="vp-meeting-action-btn vp-meeting-action-btn-announce"
                            onClick={() => {
                              setSelectedMeeting(meeting);
                              setIsAnnounceModalOpen(true);
                            }}
                            title="Broadcast alert alerts to GS / Senate members"
                          >
                            <Megaphone size={12} /> Post Alerts
                          </button>
                          <span style={{ fontSize: '0.74rem', color: '#15803d', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <CheckCircle2 size={12} /> Finalized
                          </span>
                        </>
                      )}

                      {/* COMPLETED meetings MOM badge */}
                      {meeting.status === 'completed' && (
                        <span style={{ fontSize: '0.74rem', color: 'var(--primary-blue)', fontWeight: 600 }}>
                          MoM Published ✓
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
