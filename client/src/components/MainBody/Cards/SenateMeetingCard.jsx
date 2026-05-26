import './CSS/SenateMeetingCard.css';

const SenateMeetingCard = () => {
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
          <span className="date-value orange-text">31 May 2025</span>
          <span className="day-value">(Saturday)</span>
        </div>

        <div className="meta-info-section">
          <div className="meta-block">
            <span className="meta-label">Meeting Time</span>
            <span className="meta-value text-dark-orange">05:00 PM</span>
          </div>
          
          <div className="meta-block">
            <span className="meta-label">Venue</span>
            <span className="meta-value venue-text">Students' Activity Centre (SAC)</span>
          </div>
        </div>
      </div>

      <div className="status-banner banner-orange">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <polyline points="12 8 12 12 14 14"></polyline>
        </svg>
        Meeting Scheduled
      </div>
    </div>
  );
};

export default SenateMeetingCard;