import './CSS/SubmissionCard.css';
import { formatDate, getDayOfWeek } from '../../../utils/meetingDates';

const SubmissionCard = ({ meeting, isLoading = false }) => {
  const submissionStartDate = formatDate(meeting?.submissionStartDate);
  const submissionDeadline = formatDate(meeting?.submissionDeadline);
  const submissionsOpen = Boolean(meeting?.isSubmissionOpen);

  return (
    <div className="timeline-card submission-window-card">
      <div className="timeline-header">
        <div className="timeline-icon purple-icon">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
        </div>
        <h4 className="timeline-title">Agenda Submission Window</h4>
      </div>

      <div className="timeline-body">
        <div className="date-section">
          <span className="date-label">Submission Start Date</span>
          <span className="date-value purple-text">
            {isLoading ? 'Loading...' : submissionStartDate || 'Pending VP notice'}
          </span>
          <span className="day-value">
            {isLoading ? ' ' : submissionStartDate ? `(${getDayOfWeek(meeting?.submissionStartDate)})` : 'Pending VP notice'}
          </span>
        </div>

        <div className="divider-line"></div>

        <div className="date-section">
          <span className="date-label">Submission Deadline</span>
          <span className="date-value purple-text">
            {isLoading ? 'Loading...' : submissionDeadline || 'Pending VP notice'}
          </span>
          <span className="day-value">
            {isLoading ? ' ' : submissionDeadline ? `(${getDayOfWeek(meeting?.submissionDeadline)})` : 'Pending VP notice'}
          </span>
        </div>
      </div>

      <div className="status-banner banner-purple">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <polyline points="12 6 12 12 16 14"></polyline>
        </svg>
        {isLoading ? 'Loading submission window...' : !meeting ? 'Awaiting VP Schedule' : submissionsOpen ? 'Submissions Open' : 'Submissions Closed'}
      </div>
    </div>
  );
};

export default SubmissionCard;