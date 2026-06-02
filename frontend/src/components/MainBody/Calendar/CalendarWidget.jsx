import { useEffect, useMemo, useState } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import './CalendarWidget.css';
import { buildDateRangeKeys, getCalendarFocusDate, toDateKey } from '../../../utils/meetingDates';

export default function CalendarWidget({ meeting, isLoading = false }) {
  const [activeStartDate, setActiveStartDate] = useState(getCalendarFocusDate(meeting));
  const [value, setValue] = useState(getCalendarFocusDate(meeting));

  const eventMarkers = useMemo(() => ({
    submissionDays: buildDateRangeKeys(meeting?.submissionStartDate, meeting?.submissionDeadline),
    meetingDay: toDateKey(meeting?.meetingDate),
  }), [meeting]);

  useEffect(() => {
    const focusDate = getCalendarFocusDate(meeting);
    setActiveStartDate(focusDate);
    setValue(focusDate);
  }, [meeting]);

  const tileClassName = ({ date, view }) => {
    if (view !== 'month') return null;

    const dayKey = toDateKey(date);
    const isNeighboringMonth =
      date.getMonth() !== activeStartDate.getMonth() ||
      date.getFullYear() !== activeStartDate.getFullYear();

    const classes = ['day-cell'];

    if (isNeighboringMonth) {
      classes.push('standard-padding-day');
    }

    if (eventMarkers.submissionDays.has(dayKey)) {
      classes.push('highlighted-submission');
    }

    if (dayKey && dayKey === eventMarkers.meetingDay) {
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
      {!isLoading && !meeting && (
        <p className="calendar-empty-state">VP meeting schedule not announced yet.</p>
      )}
    </div>
  );
}