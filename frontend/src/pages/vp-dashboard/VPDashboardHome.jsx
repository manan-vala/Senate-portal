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
import VPAgendasRegistry from './VPAgendasRegistry';
import { getFirstName } from '../../utils/auth';
import { getMeetingTypeLabel, getMeetingTypeDescription } from '../../utils/meetingType';

export default function VPDashboardHome() {
  const {
    agendas,
    loading,
    error,
    ownAgendas,
    gsAgendas,
    senateAgendas,
    finalisedAgendas,
    activeAgendasList,
    activeTab,
    setActiveTab,
    handleFinaliseAgenda,
    finaliseLoadingId,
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
    setIsAnnounceModalOpen,
    handleEditOwnAgenda,
    handleDeleteOwnAgenda,
  } = useOutletContext();

  const firstName = getFirstName(currentUser?.name);

  return (
    <>
      {/* Welcome Back Header Section (Full Width at the Top) */}
      <div className="vp-hero-card" style={{ marginBottom: '24px', width: '100%' }}>
        <h1 className="vp-hero-title" style={{ fontSize: '1.75rem', fontWeight: 800 }}>Welcome back, {firstName}! 👋</h1>
        <p className="vp-hero-subtitle" style={{ fontSize: '0.92rem', color: 'var(--text-muted)' }}>Here's what's happening with the Students' Senate.</p>
      </div>

      {/* Overview + Upcoming Meeting row, with announcements full-width below */}
      <section className="vp-home-overview-section">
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

        {/* Latest Announcements — full width, separate row below the two widgets */}
        <footer className="vp-announcements-card vp-home-announcements">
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
      </section>

      {/* Sub-section 2: Stats Summary Card Grid */}
      <section className="vp-stats-grid">
        <div className="vp-stat-card">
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
          {upcomingMeeting && (
            <p className="vp-stat-card-meta" style={{ marginTop: '4px' }}>
              Type: {getMeetingTypeLabel(upcomingMeeting.meetingType)} ({getMeetingTypeDescription(upcomingMeeting.meetingType)})
            </p>
          )}
          <span className="vp-stat-card-action" onClick={() => navigate('/vp-dashboard/manage-meetings')}>
            View Details <ArrowRight size={14} />
          </span>
        </div>

        <div className="vp-stat-card">
          <div className="vp-stat-card-header">
            <span className="vp-stat-card-title">Agenda Submission Deadline</span>
            <div className="vp-stat-icon-box">
              <Clock size={18} />
            </div>
          </div>
          <h2 className="vp-stat-card-value">
            {meetingLoading ? 'Loading...' : upcomingMeeting ? formatDate(upcomingMeeting.submissionDeadline) : 'Closed'}
          </h2>
          <p className="vp-stat-card-meta vp-stat-card-meta--row">
            {upcomingMeeting
              ? (
                <>
                  {upcomingMeeting.status === 'open' && (
                    <span className="vp-stat-status-dot" aria-hidden="true" />
                  )}
                  {upcomingMeeting.status === 'open' ? 'Submissions are open' : `Status: ${upcomingMeeting.status}`}
                </>
              )
              : 'No active window'}
          </p>
          <span className="vp-stat-card-action" onClick={() => navigate('/vp-dashboard/submit-agenda')}>
            Submit Now <ArrowRight size={14} />
          </span>
        </div>

        <div className="vp-stat-card">
          <div className="vp-stat-card-header">
            <span className="vp-stat-card-title">Total Agendas Submitted</span>
            <div className="vp-stat-icon-box">
              <FileText size={18} />
            </div>
          </div>
          <h2 className="vp-stat-card-value">{agendas.length}</h2>
          <p className="vp-stat-card-meta">From all sources</p>
          <span
            className="vp-stat-card-action"
            onClick={() => {
              setActiveTab('senate');
              navigate('/vp-dashboard/review-agendas');
            }}
          >
            Review Agendas <ArrowRight size={14} />
          </span>
        </div>

        <div className="vp-stat-card">
          <div className="vp-stat-card-header">
            <span className="vp-stat-card-title">My Submitted Agendas</span>
            <div className="vp-stat-icon-box">
              <Plus size={18} />
            </div>
          </div>
          <h2 className="vp-stat-card-value">{ownAgendas.length}</h2>
          <p className="vp-stat-card-meta">Under review</p>
          <span className="vp-stat-card-action" onClick={() => navigate('/vp-dashboard/my-agendas')}>
            View My Agendas <ArrowRight size={14} />
          </span>
        </div>
      </section>

      <VPAgendasRegistry
        loading={loading}
        error={error}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        ownAgendas={ownAgendas}
        gsAgendas={gsAgendas}
        senateAgendas={senateAgendas}
        finalisedAgendas={finalisedAgendas}
        activeAgendasList={activeAgendasList}
        formatDate={formatDate}
        onFinalise={handleFinaliseAgenda}
        finaliseLoadingId={finaliseLoadingId}
        onReview={(agenda) => {
          setSelectedAgenda(agenda);
          setReviewItemNumber(agenda.itemNumber || '');
          setReviewVpRemarks(agenda.vpRemarks || '');
          setReviewMergedInto(agenda.mergedInto || '');
          setIsReviewModalOpen(true);
        }}
        onEdit={handleEditOwnAgenda}
        onDelete={handleDeleteOwnAgenda}
        showOwnActions={activeTab === 'own'}
        ownEditDeleteOnly={activeTab === 'own'}
      />

    </>
  );
}
