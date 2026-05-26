import { Megaphone, Calendar, FileText } from 'lucide-react';
import './RecentAnnouncements.css';

export default function RecentAnnouncements() {
  return (
    <div className="announcements-container">
      <div className="announcements-header">
        <h2 className="announcements-title">Recent Announcements</h2>
        <a href="#" className="view-all-link">View All</a>
      </div>

      <div className="announcements-list">
        
        {/* Announcement 1 */}
        <div className="announcement-item">
          <div className="announcement-icon-box note-purple">
            <Megaphone size={16} />
          </div>
          <div className="announcement-content">
            <h4 className="announcement-heading">Agenda submission window is now closed.</h4>
            <p className="announcement-text">Thank you for all the submissions.</p>
            <span className="announcement-date">25 May 2025</span>
          </div>
        </div>

        {/* Announcement 2 */}
        <div className="announcement-item">
          <div className="announcement-icon-box note-green">
            <Calendar size={16} />
          </div>
          <div className="announcement-content">
            <h4 className="announcement-heading">Students' Senate Meeting on 31st May 2025</h4>
            <p className="announcement-text">Please check the finalized agenda in your dashboard.</p>
            <span className="announcement-date">23 May 2025</span>
          </div>
        </div>

        {/* Announcement 3 */}
        <div className="announcement-item">
          <div className="announcement-icon-box note-blue">
            <FileText size={16} />
          </div>
          <div className="announcement-content">
            <h4 className="announcement-heading">Minutes of previous meeting uploaded.</h4>
            <p className="announcement-text">Meeting held on 17th May 2025.</p>
            <span className="announcement-date">18 May 2025</span>
          </div>
        </div>

      </div>
    </div>
  );
}