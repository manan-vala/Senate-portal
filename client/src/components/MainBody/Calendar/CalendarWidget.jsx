import { useMemo, useState } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import './CalendarWidget.css';

export default function CalendarWidget() {
  const [activeStartDate, setActiveStartDate] = useState(new Date(2025, 4, 1));
  const [value, setValue] = useState(new Date(2025, 4, 25));

  const eventMarkers = useMemo(() => ({
    submissionDays: new Set([18, 19, 20, 21, 22, 23, 24, 25]),
    meetingDay: 31,
  }), []);

  const tileClassName = ({ date, view }) => {
    if (view !== 'month') return null;

    const isCurrentMonth = date.getFullYear() === 2025 && date.getMonth() === 4;
    const dayNumber = date.getDate();

    const classes = ['day-cell'];

    if (!isCurrentMonth) {
      classes.push('standard-padding-day');
    }

    if (isCurrentMonth && eventMarkers.submissionDays.has(dayNumber)) {
      classes.push('highlighted-submission');
    }

    if (isCurrentMonth && dayNumber === eventMarkers.meetingDay) {
      classes.push('highlighted-meeting');
    }

    return classes.join(' ');
  };

  return (
    <div className="calendar-card">
      <Calendar
        className="react-calendar-widget"
        value={value}
        activeStartDate={activeStartDate}
        onActiveStartDateChange={({ activeStartDate: nextStartDate }) => {
          if (nextStartDate) {
            setActiveStartDate(nextStartDate);
          }
        }}
        onChange={setValue}
        tileClassName={tileClassName}
        showNeighboringMonth
        prevLabel={null}
        nextLabel={null}
        prev2Label={null}
        next2Label={null}
      />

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