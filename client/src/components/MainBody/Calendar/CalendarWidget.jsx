import { ChevronLeft, ChevronRight } from 'lucide-react';
import './CalendarWidget.css';

export default function CalendarWidget() {
  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Grid structure matches May 2025 exactly as pictured
  const calendarDays = [
    { day: 27, currentMonth: false }, { day: 28, currentMonth: false }, { day: 29, currentMonth: false }, { day: 30, currentMonth: false },
    { day: 1, currentMonth: true }, { day: 2, currentMonth: true }, { day: 3, currentMonth: true },
    { day: 4, currentMonth: true }, { day: 5, currentMonth: true }, { day: 6, currentMonth: true },
    { day: 7, currentMonth: true }, { day: 8, currentMonth: true }, { day: 9, currentMonth: true }, { day: 10, currentMonth: true },
    { day: 11, currentMonth: true }, { day: 12, currentMonth: true }, { day: 13, currentMonth: true },
    { day: 14, currentMonth: true }, { day: 15, currentMonth: true }, { day: 16, currentMonth: true }, { day: 17, currentMonth: true },
    { day: 18, currentMonth: true, type: 'submission-start' }, { day: 19, currentMonth: true }, { day: 20, currentMonth: true },
    { day: 21, currentMonth: true }, { day: 22, currentMonth: true }, { day: 23, currentMonth: true }, { day: 24, currentMonth: true },
    { day: 25, currentMonth: true, type: 'submission-end' }, { day: 26, currentMonth: true }, { day: 27, currentMonth: true },
    { day: 28, currentMonth: true }, { day: 29, currentMonth: true }, { day: 30, currentMonth: true },
    { day: 31, currentMonth: true, type: 'senate-meeting' },
    { day: 1, currentMonth: false }, { day: 2, currentMonth: false }, { day: 3, currentMonth: false },
    { day: 4, currentMonth: false }, { day: 5, currentMonth: false }, { day: 6, currentMonth: false }, { day: 7, currentMonth: false }
  ];

  return (
    <div className="calendar-card">
      {/* Header Controls */}
      <div className="calendar-header">
        <button className="nav-btn">
          <ChevronLeft size={16} />
        </button>
        <h3 className="month-year-title">May 2025</h3>
        <button className="nav-btn">
          <ChevronRight size={16} />
        </button>
      </div>

      {/* Days of Week Row */}
      <div className="days-of-week-grid">
        {daysOfWeek.map((day) => (
          <div key={day} className="weekday-label">{day}</div>
        ))}
      </div>

      {/* Month Days Grid */}
      <div className="days-grid">
        {calendarDays.map((item, index) => {
          let dayClass = "day-cell";
          if (!item.currentMonth) dayClass += " standard-padding-day";
          if (item.type === 'submission-start' || item.type === 'submission-end') dayClass += " highlighted-submission";
          if (item.type === 'senate-meeting') dayClass += " highlighted-meeting";

          return (
            <div key={index} className={dayClass}>
              {item.day}
            </div>
          );
        })}
      </div>

      {/* Divider */}
      <hr className="calendar-divider" />

      {/* Legend Footer */}
      <div className="calendar-legend">
        <div className="legend-item">
          <span className="dot dot-purple"></span>
          <span className="legend-text">Submission Period</span>
        </div>
        <div className="legend-item">
          <span className="dot dot-orange"></span>
          <span className="legend-text">Senate Meeting</span>
        </div>
      </div>
    </div>
  );
}