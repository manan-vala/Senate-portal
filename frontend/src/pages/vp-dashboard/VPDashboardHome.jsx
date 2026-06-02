import React from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Calendar,
  Clock,
  MapPin,
  FileText,
  Plus,
  ArrowRight,
  ChevronRight,
  Bell
} from 'lucide-react';
import Overview from '../../components/Overview/Overview';
import { getFirstName } from '../../utils/auth';

export default function VPDashboardHome() {
  const {
    agendas,
    loading,
    error,
    ownAgendas,
    gsAgendas,
    senateAgendas,
    activeAgendasList,
    activeTab,
    setActiveTab,
    upcomingMeeting,
    meetingLoading,
    meetings,
    meetingsLoading,
    currentUser,
    formatDate,
    getDayOfWeek,
    getOrdinalSuffix,
    navigate,
    setSelectedAgenda,
    setReviewItemNumber,
    setReviewVpRemarks,
    setReviewMergedInto,
    setIsReviewModalOpen,
    setSelectedMeeting,
    setIsAnnounceModalOpen
  } = useOutletContext();

  const firstName = getFirstName(currentUser?.name);

  return (
    <>
      {/* Welcome Back Header Section (Full Width at the Top) */}
      <div className="vp-hero-card" style={{ marginBottom: '24px', width: '100%' }}>
        <h1 className="vp-hero-title" style={{ fontSize: '1.75rem', fontWeight: 800 }}>Welcome back, {firstName}! 👋</h1>
        <p className="vp-hero-subtitle" style={{ fontSize: '0.92rem', color: 'var(--text-muted)' }}>Here's what's happening with the Students' Senate.</p>
      </div>

      {/* Side-by-Side Content Row: Overview (Left) and Upcoming Meeting Card (Right) */}
      <div className="vp-home-flex-row">
        {/* Left Side: Overview Component */}
        <div className="vp-home-flex-left">
          <Overview agendas={agendas} meetings={meetings} loading={loading || meetingsLoading} />
        </div>

        {/* Right Side: Upcoming Meeting Widget */}
        <div className="vp-widget vp-home-flex-right">
          <div className="vp-widget-header" style={{ padding: '12px 16px', borderBottom: '1px solid var(--card-border)' }}>
            <h3 className="vp-widget-title" style={{ margin: 0, fontSize: '0.88rem', fontWeight: 700 }}>Upcoming Meeting</h3>
          </div>
          <div className="vp-meeting-card" style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '16px' }}>
            <span className="vp-meeting-number" style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--primary-blue)', backgroundColor: 'rgba(30, 64, 175, 0.08)', padding: '6px 12px', borderRadius: '6px' }}>
              {upcomingMeeting
                ? (upcomingMeeting.meetingNumber
                  ? `${upcomingMeeting.meetingNumber}${getOrdinalSuffix(upcomingMeeting.meetingNumber)} Students' Senate Meeting`
                  : upcomingMeeting.title)
                : 'No Meeting Scheduled'}
            </span>
            <div className="vp-meeting-row" style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Clock size={20} className="vp-meeting-row-icon" style={{ color: 'var(--primary-blue)', opacity: 0.9 }} />
              <span style={{ fontSize: '0.96rem', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.4 }}>
                {upcomingMeeting
                  ? `${formatDate(upcomingMeeting.meetingDate)} (${getDayOfWeek(upcomingMeeting.meetingDate)})`
                  : 'TBD'}
                <br />
                <span style={{ color: 'var(--primary-blue)', fontWeight: 800 }}>
                  {upcomingMeeting ? `${upcomingMeeting.meetingTime || '05:00 PM'} onwards` : 'TBD'}
                </span>
              </span>
            </div>
            <div className="vp-meeting-row" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <MapPin size={20} className="vp-meeting-row-icon" style={{ color: 'var(--primary-blue)', opacity: 0.9 }} />
              <span style={{ fontSize: '0.96rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {upcomingMeeting ? upcomingMeeting.venue : 'TBD'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Sub-section 2: Stats Summary Card Grid */}
      <section className="vp-stats-grid">
        <div className="vp-stat-card card-blue">
          <div className="vp-stat-card-header">
            <span className="vp-stat-card-title">Upcoming Senate Meeting</span>
            <div className="vp-stat-icon-box">
              <Calendar size={18} />
            </div>
          </div>
          <h2 className="vp-stat-card-value">
            {meetingLoading ? 'Loading...' : upcomingMeeting ? formatDate(upcomingMeeting.meetingDate) : 'None Scheduled'}
          </h2>
          <p className="vp-stat-card-meta">
            {upcomingMeeting
              ? `${getDayOfWeek(upcomingMeeting.meetingDate)}, ${upcomingMeeting.meetingTime || '05:00 PM'} onwards`
              : 'No upcoming meetings'}
          </p>
          <span className="vp-stat-card-action" onClick={() => navigate('/vp-dashboard/manage-meetings')}>
            View Details <ArrowRight size={14} />
          </span>
        </div>

        <div className="vp-stat-card card-green">
          <div className="vp-stat-card-header">
            <span className="vp-stat-card-title">Agenda Submission Deadline</span>
            <div className="vp-stat-icon-box">
              <Clock size={18} />
            </div>
          </div>
          <h2 className="vp-stat-card-value">
            {meetingLoading ? 'Loading...' : upcomingMeeting ? formatDate(upcomingMeeting.submissionDeadline) : 'Closed'}
          </h2>
          <p className="vp-stat-card-meta" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            {upcomingMeeting
              ? (
                <>
                  {upcomingMeeting.status === 'open' && (
                    <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--green-500)' }}></span>
                  )}
                  {upcomingMeeting.status === 'open' ? 'Submissions are open' : `Status: ${upcomingMeeting.status}`}
                </>
              )
              : 'No active window'}
          </p>
          <span className="vp-stat-card-action" onClick={() => navigate('/submit-agenda')}>
            Submit Now <ArrowRight size={14} />
          </span>
        </div>

        <div className="vp-stat-card card-yellow">
          <div className="vp-stat-card-header">
            <span className="vp-stat-card-title">Total Agendas Submitted</span>
            <div className="vp-stat-icon-box">
              <FileText size={18} />
            </div>
          </div>
          <h2 className="vp-stat-card-value">{agendas.length}</h2>
          <p className="vp-stat-card-meta">From all sources</p>
          <span className="vp-stat-card-action" onClick={() => {
            const el = document.querySelector('.vp-table-card');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}>
            View Agendas Registry <ArrowRight size={14} />
          </span>
        </div>

        <div className="vp-stat-card card-red">
          <div className="vp-stat-card-header">
            <span className="vp-stat-card-title">My Submitted Agendas</span>
            <div className="vp-stat-icon-box">
              <Plus size={18} />
            </div>
          </div>
          <h2 className="vp-stat-card-value">{ownAgendas.length}</h2>
          <p className="vp-stat-card-meta">Under review</p>
          <span className="vp-stat-card-action" onClick={() => setActiveTab('own')}>
            View My Agendas <ArrowRight size={14} />
          </span>
        </div>
      </section>

      {/* Sub-section 3: Full Width Agendas Registry */}
      <div className="vp-table-card">
        {/* Table Card Header: Includes title and tabs selector */}
        <div className="vp-table-card-header">
          <div className="vp-table-card-top">
            <h3 className="vp-table-card-title">Agendas Registry</h3>
          </div>

          {/* Tabs Navigation: Toggles between My Agendas, GS Submitted, and Senate Submitted */}
          <div className="vp-tabs-nav">
            <button
              className={`vp-tab-btn ${activeTab === 'own' ? 'active' : ''}`}
              onClick={() => setActiveTab('own')}
            >
              My Agendas
              <span className="vp-tab-count">{ownAgendas.length}</span>
            </button>
            <button
              className={`vp-tab-btn ${activeTab === 'gs' ? 'active' : ''}`}
              onClick={() => setActiveTab('gs')}
            >
              GS Submitted
              <span className="vp-tab-count">{gsAgendas.length}</span>
            </button>
            <button
              className={`vp-tab-btn ${activeTab === 'senate' ? 'active' : ''}`}
              onClick={() => setActiveTab('senate')}
            >
              Senate Submitted
              <span className="vp-tab-count">{senateAgendas.length}</span>
            </button>
          </div>
        </div>

        {/* Table Body / Interactive Load States */}
        {loading ? (
          <div className="vp-loading-state">
            <div className="vp-spinner"></div>
            <p>Loading agendas from the registry...</p>
          </div>
        ) : error ? (
          <div className="vp-loading-state" style={{ color: '#ef4444' }}>
            <p>Error: {error}</p>
            <button
              className="vp-meeting-btn"
              style={{ width: 'auto', padding: '6px 16px', fontSize: '0.78rem' }}
              onClick={() => window.location.reload()}
            >
              Retry Connection
            </button>
          </div>
        ) : activeAgendasList.length === 0 ? (
          <div className="vp-empty-state">
            <FileText size={40} className="vp-empty-state-icon" />
            <h3>No Agendas Found</h3>
            <p>There are no agendas listed in this category at the moment.</p>
          </div>
        ) : (
          <div className="vp-table-container">
            <table className="vp-table">
              <thead>
                <tr>
                  <th>Agenda ID</th>
                  <th>Title</th>
                  <th>Category / Board</th>
                  <th>Submitted By</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {activeAgendasList.map((agenda) => (
                  <tr key={agenda._id}>
                    <td>
                      <span className="vp-agenda-id">{agenda.agendaId || 'TBD'}</span>
                    </td>
                    <td>
                      <div className="vp-agenda-title-cell">
                        <h4 className="vp-agenda-title" title={agenda.title}>
                          {agenda.title || 'Untitled Agenda'}
                        </h4>
                        <p className="vp-agenda-desc" title={agenda.description}>
                          {agenda.description || 'No description provided.'}
                        </p>
                      </div>
                    </td>
                    <td>
                      <span className="vp-agenda-board">{agenda.boardOrConstituency}</span>
                    </td>
                    <td>
                      <div className="vp-agenda-submitter">
                        <span className="vp-submitter-name">
                          {agenda.submittedBy?.name || 'Unknown submitter'}
                        </span>
                        <span className="vp-submitter-role">
                          {agenda.submittedBy?.role || 'Senator'}
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className="vp-agenda-date">{formatDate(agenda.createdAt)}</span>
                    </td>
                    <td>
                      <span className={`vp-status-badge ${agenda.status}`}>
                        {agenda.status?.replace('_', ' ')}
                      </span>
                    </td>
                    <td>
                      <button
                        className="vp-btn vp-btn-primary"
                        style={{
                          padding: '4px 10px',
                          fontSize: '0.74rem',
                          width: 'auto',
                          height: '28px'
                        }}
                        onClick={() => {
                          setSelectedAgenda(agenda);
                          setReviewItemNumber(agenda.itemNumber || '');
                          setReviewVpRemarks(agenda.vpRemarks || '');
                          setReviewMergedInto(agenda.mergedInto || '');
                          setIsReviewModalOpen(true);
                        }}
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Footer: Latest Announcements alert block */}
      <footer className="vp-announcements-card">
        <div className="vp-announcement-bell">
          <Bell size={20} />
        </div>
        <div className="vp-announcement-body">
          <div className="vp-announcement-header">
            <h4 className="vp-announcement-title">
              {upcomingMeeting ? upcomingMeeting.title : 'Latest Announcement'}
            </h4>
            <span className="vp-announcement-tag">Announcement</span>
          </div>
          <p className="vp-announcement-text">
            {upcomingMeeting && upcomingMeeting.announcements && upcomingMeeting.announcements.length > 0
              ? upcomingMeeting.announcements[upcomingMeeting.announcements.length - 1]
              : upcomingMeeting
                ? `Senate meeting is scheduled on ${formatDate(upcomingMeeting.meetingDate)} (${getDayOfWeek(upcomingMeeting.meetingDate)}) at ${upcomingMeeting.meetingTime || '05:00 PM'} onwards in ${upcomingMeeting.venue}.`
                : 'No upcoming senate meetings scheduled at the moment.'}
          </p>
          <div className="vp-announcements-footer">
            <span className="vp-announcement-date">
              Last updated: {upcomingMeeting ? formatDate(upcomingMeeting.updatedAt) : 'TBD'}
            </span>
            <a
              href="#"
              className="vp-announcement-link"
              onClick={(e) => {
                e.preventDefault();
                if (upcomingMeeting) {
                  setSelectedMeeting(upcomingMeeting);
                  setIsAnnounceModalOpen(true);
                } else {
                  alert('No active upcoming meeting found to manage announcements.');
                }
              }}
            >
              View All Announcements <ChevronRight size={14} />
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
