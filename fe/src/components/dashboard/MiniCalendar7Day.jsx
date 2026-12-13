import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar } from 'lucide-react';
import { getTodayDate } from '../../utils/dateUtils';
import { normalizeCheckIn } from '../../utils/checkInUtils';

export default function MiniCalendar7Day({ checkIns = [], userHabits = [] }) {
  const navigate = useNavigate();

  const days = useMemo(() => {
    const todayDateStr = getTodayDate();
    const [ty, tm, td] = todayDateStr.split('-').map(Number);
    const baseUtc = new Date(Date.UTC(ty, tm - 1, td));
    const list = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date(baseUtc.getTime() - i * 86400000);
      const dateStr = d.toISOString().slice(0, 10);
      const dayName = d.toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'narrow' });
      const dayNum = d.getUTCDate();
      const isToday = dateStr === todayDateStr;
      const readableDate = d.toLocaleDateString('en-US', {
        timeZone: 'UTC',
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });

      const rawCheckIn = checkIns.find((c) => c.date === dateStr);
      const checkIn = rawCheckIn ? normalizeCheckIn(rawCheckIn, userHabits) : null;

      let colorClass = 'no-checkin';
      let pctText = '—';
      let statusLabel = 'No check-in recorded';

      if (checkIn) {
        const cls = (checkIn.classification || checkIn.status || '').toUpperCase();
        const numericScore =
          checkIn.dailyScore !== undefined ? Math.round(Number(checkIn.dailyScore) * 100) : null;

        if (cls === 'FULL') {
          colorClass = 'full';
          pctText = '100%';
          statusLabel = '100% — Full Adherence';
        } else if (cls === 'PARTIAL') {
          colorClass = 'partial';
          pctText = numericScore !== null ? `${numericScore}%` : 'Partial';
          statusLabel = `${pctText} — Partial Adherence`;
        } else if (cls === 'LOW') {
          colorClass = 'low';
          pctText = numericScore !== null ? `${numericScore}%` : 'Low';
          statusLabel = `${pctText} — Low Adherence`;
        } else if (cls === 'MISSED') {
          colorClass = 'missed';
          pctText = '0%';
          statusLabel = '0% — Missed Routine';
        }
      }

      const tooltipText = isToday
        ? `${readableDate} (Today): ${statusLabel}`
        : `${readableDate}: ${statusLabel}`;

      list.push({
        dateStr,
        dayName,
        dayNum,
        isToday,
        colorClass,
        pctText,
        tooltipText,
      });
    }

    return list;
  }, [checkIns, userHabits]);

  return (
    <div className="dash-card">
      <div className="dash-card-header">
        <h2 className="dash-card-title">
          <Calendar size={18} />
          <span>Recent 7-Day Consistency</span>
        </h2>
        <Link
          to="/calendar"
          className="btn-add-reading"
          id="btnViewFullCalendar"
          style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}
        >
          View Calendar →
        </Link>
      </div>

      <div className="mini-calendar-row" id="miniCalendarPreviewRow">
        {days.map((day) => (
          <div
            key={day.dateStr}
            className={`mini-day-cell ${day.colorClass} ${day.isToday ? 'is-today' : ''}`}
            title={day.tooltipText}
            tabIndex={0}
            aria-label={day.tooltipText}
            onClick={() => navigate('/calendar', { state: { focusDate: day.dateStr } })}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                navigate('/calendar', { state: { focusDate: day.dateStr } });
              }
            }}
          >
            <span className="mini-day-name">{day.dayName}</span>
            <span className="mini-day-date">{day.dayNum}</span>
            <span className={`mini-day-dot ${day.colorClass}`}></span>
            <span className={`mini-day-score ${day.colorClass}`}>{day.pctText}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
