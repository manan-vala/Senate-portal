import './CSS/SenateMeetingCard.css';
import { formatDate, getDayOfWeek } from '../../../utils/meetingDates';

const SenateMeetingCard = ({ meeting, isLoading = false }) => {
  const meetingDate = meeting?.meetingDate ? new Date(meeting.meetingDate) : null;
  const meetingTime = meeting?.meetingTime || 'TBD';
  const venue = meeting?.venue || 'TBD';

  return (
    <div className="timeline-card meeting-window-card">
      <div className="timeline-header">
        <div className="timeline-icon orange-icon">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
        </div>
        <h4 className="timeline-title">Upcoming Senate Meeting</h4>
      </div>

      <div className="timeline-body">
        <div className="date-section">
          <span className="date-label">Senate Meeting Date</span>
          <span className="date-value orange-text">
            {isLoading ? 'Loading...' : formatDate(meetingDate)}
          </span>
          <span className="day-value">
            {isLoading ? ' ' : meetingDate ? `(${getDayOfWeek(meetingDate)})` : 'Pending VP notice'}
          </span>
        </div>

        <div className="meta-info-section">
          <div className="meta-block">
            <span className="meta-label">Meeting Time</span>
            <span className="meta-value text-dark-orange">{isLoading ? 'Loading...' : meetingTime}</span>
          </div>
          
          <div className="meta-block">
            <span className="meta-label">Venue</span>
            <span className="meta-value venue-text">{isLoading ? 'Loading...' : venue}</span>
          </div>
        </div>
      </div>

      <div className="status-banner banner-orange">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <polyline points="12 8 12 12 14 14"></polyline>
        </svg>
        {isLoading ? 'Loading meeting details...' : meetingDate ? 'Meeting Scheduled' : 'Awaiting VP Schedule'}
      </div>
    </div>
  );
};

export default SenateMeetingCard;