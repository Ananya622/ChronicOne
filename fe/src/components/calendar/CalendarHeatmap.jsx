import React, { useEffect, useMemo, useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  MONTH_NAMES,
  WEEKDAY_NAMES,
  formatDateKey,
  getAppCalendarYearMonth,
  getTodayDate,
} from '../../utils/dateUtils';
import { getClassificationClass, normalizeCheckIn } from '../../utils/checkInUtils';

export default function CalendarHeatmap({
  checkIns = [],
  userHabits = [],
  year,
  month,
  onMonthChange,
  selectedDate,
  onSelectDate,
}) {
  const [tooltip, setTooltip] = useState(null);
  const todayDateStr = getTodayDate();

  useEffect(() => {
    if (!tooltip) return;
    const clearOnScroll = () => setTooltip(null);
    window.addEventListener('scroll', clearOnScroll, { capture: true, passive: true });
    return () => window.removeEventListener('scroll', clearOnScroll, { capture: true });
  }, [tooltip]);

  const checkInByDate = useMemo(() => {
    const map = {};
    checkIns.forEach((raw) => {
      const normalized = normalizeCheckIn(raw, userHabits);
      if (normalized && normalized.date) {
        map[normalized.date] = normalized;
      }
    });
    return map;
  }, [checkIns, userHabits]);

  const calendarCells = useMemo(() => {
    const daysInCurrentMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    const daysInPrevMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const firstDayOfWeek = new Date(Date.UTC(year, month, 1)).getUTCDay();
    // Monday-first offset (0 = Mon, 6 = Sun)
    const startOffset = (firstDayOfWeek + 6) % 7;

    const cells = [];

    for (let p = startOffset - 1; p >= 0; p--) {
      cells.push({
        key: `prev-${p}`,
        isPadding: true,
        dayNum: daysInPrevMonth - p,
      });
    }

    for (let d = 1; d <= daysInCurrentMonth; d++) {
      const dateStr = formatDateKey(year, month, d);
      const checkIn = checkInByDate[dateStr] || null;
      const classification = checkIn ? checkIn.classification || checkIn.status : null;
      const colorClass = getClassificationClass(classification);

      let tagText = '';
      if (classification === 'FULL') tagText = '100%';
      else if (classification === 'PARTIAL') {
        tagText = `${Math.round((checkIn.dailyScore ?? 0.75) * 100)}%`;
      } else if (classification === 'LOW') {
        tagText = `${Math.round((checkIn.dailyScore ?? 0.25) * 100)}%`;
      } else if (classification === 'MISSED') {
        tagText = '0%';
      }

      cells.push({
        key: dateStr,
        isPadding: false,
        dayNum: d,
        dateStr,
        checkIn,
        classification,
        colorClass,
        tagText,
        isToday: dateStr === todayDateStr,
      });
    }

    const totalRendered = startOffset + daysInCurrentMonth;
    const remainingCells = (7 - (totalRendered % 7)) % 7;
    for (let n = 1; n <= remainingCells; n++) {
      cells.push({
        key: `next-${n}`,
        isPadding: true,
        dayNum: n,
      });
    }

    return cells;
  }, [year, month, checkInByDate, todayDateStr]);

  const handlePrevMonth = () => {
    if (month === 0) {
      onMonthChange(year - 1, 11);
    } else {
      onMonthChange(year, month - 1);
    }
  };

  const handleNextMonth = () => {
    if (month === 11) {
      onMonthChange(year + 1, 0);
    } else {
      onMonthChange(year, month + 1);
    }
  };

  const handleTodayMonth = () => {
    const ym = getAppCalendarYearMonth();
    onMonthChange(ym.year, ym.month);
  };

  const showCellTooltip = (e, cell) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const tooltipWidth = 170;
    let left = rect.left + rect.width / 2 - tooltipWidth / 2;
    let top = rect.top - 65;

    if (left < 10) left = 10;
    if (left + tooltipWidth > window.innerWidth - 10) {
      left = window.innerWidth - tooltipWidth - 10;
    }
    if (top < 10) top = rect.bottom + 8;

    let statusDisplay = 'No check-in recorded';
    let adherenceDisplay = '--';
    let statusColor = 'var(--text-muted)';

    if (cell.checkIn) {
      const cls = cell.classification;
      const scorePct = Math.round((cell.checkIn.dailyScore || 0) * 100);
      adherenceDisplay = `${scorePct}%`;

      if (cls === 'FULL') {
        statusDisplay = 'Full Adherence';
        statusColor = '#34D399';
      } else if (cls === 'PARTIAL') {
        statusDisplay = 'Partial Adherence';
        statusColor = '#2DD4BF';
      } else if (cls === 'LOW') {
        statusDisplay = 'Low Adherence';
        statusColor = '#FBBF24';
      } else if (cls === 'MISSED') {
        statusDisplay = 'Missed Routine';
        statusColor = '#FB7185';
      }
    }

    setTooltip({
      readableDate: `${MONTH_NAMES[month]} ${cell.dayNum}, ${year}`,
      adherenceDisplay,
      statusDisplay,
      statusColor,
      left,
      top,
    });
  };

  const hideCellTooltip = () => setTooltip(null);

  return (
    <>
      {/* 1. Header Card & Month Navigation Controls */}
      <div className="calendar-header-card">
        <div className="calendar-title-group">
          <h1>
            <CalendarIcon style={{ color: 'var(--primary-teal)', width: 26, height: 26 }} />
            <span>Calendar</span>
          </h1>
          <p className="calendar-subtitle">
            Track your daily health routine and see your consistency over time.
          </p>
        </div>

        <div className="month-nav-controls">
          <button
            type="button"
            className="btn-nav-month"
            id="btnPrevMonth"
            title="Previous Month"
            aria-label="Previous Month"
            onClick={handlePrevMonth}
          >
            <ChevronLeft size={16} />
            <span>Previous</span>
          </button>

          <div className="month-display-pill" id="currentMonthYearDisplay">
            {MONTH_NAMES[month]} {year}
          </div>

          <button
            type="button"
            className="btn-nav-month"
            id="btnNextMonth"
            title="Next Month"
            aria-label="Next Month"
            onClick={handleNextMonth}
          >
            <span>Next</span>
            <ChevronRight size={16} />
          </button>

          <button
            type="button"
            className="btn-nav-month btn-today"
            id="btnTodayMonth"
            title="Jump to Current Month"
            onClick={handleTodayMonth}
          >
            <span>Today</span>
          </button>
        </div>
      </div>

      {/* 2. Heatmap Grid Card */}
      <div className="calendar-grid-card">
        <div className="calendar-grid-wrapper">
          <div className="weekday-header-row" id="weekdayHeaderRow">
            {WEEKDAY_NAMES.map((dayName) => (
              <div key={dayName} className="weekday-header-cell">
                {dayName}
              </div>
            ))}
          </div>

          <div className="calendar-days-grid" id="calendarDaysGrid">
            {calendarCells.map((cell) => {
              if (cell.isPadding) {
                return (
                  <div key={cell.key} className="cal-day-cell padding-cell">
                    <span className="cal-day-number">{cell.dayNum}</span>
                  </div>
                );
              }

              const isSelected = selectedDate === cell.dateStr;

              return (
                <div
                  key={cell.key}
                  className={`cal-day-cell ${cell.colorClass} ${cell.isToday ? 'is-today' : ''} ${
                    isSelected ? 'is-selected' : ''
                  }`}
                  data-date={cell.dateStr}
                  tabIndex={0}
                  role="button"
                  aria-label={`View details for ${MONTH_NAMES[month]} ${cell.dayNum}, ${year}`}
                  onMouseEnter={(e) => showCellTooltip(e, cell)}
                  onMouseLeave={hideCellTooltip}
                  onFocus={(e) => showCellTooltip(e, cell)}
                  onBlur={hideCellTooltip}
                  onClick={() =>
                    onSelectDate({
                      dateStr: cell.dateStr,
                      checkIn: cell.checkIn,
                      day: cell.dayNum,
                      month,
                      year,
                    })
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectDate({
                        dateStr: cell.dateStr,
                        checkIn: cell.checkIn,
                        day: cell.dayNum,
                        month,
                        year,
                      });
                    }
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      width: '100%',
                    }}
                  >
                    <span className="cal-day-number">{cell.dayNum}</span>
                  </div>
                  <span className="cal-day-pill-tag">{cell.tagText}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Heatmap Visual Legend */}
        <div className="heatmap-legend-row" aria-label="Heatmap Legend">
          <div className="legend-item">
            <span className="legend-swatch full"></span>
            <span>Full (100%)</span>
          </div>
          <div className="legend-item">
            <span className="legend-swatch partial"></span>
            <span>Partial (50-99%)</span>
          </div>
          <div className="legend-item">
            <span className="legend-swatch low"></span>
            <span>Low (1-49%)</span>
          </div>
          <div className="legend-item">
            <span className="legend-swatch missed"></span>
            <span>Missed (0%)</span>
          </div>
          <div className="legend-item">
            <span className="legend-swatch no-checkin"></span>
            <span>No check-in</span>
          </div>
        </div>
      </div>

      {/* Floating Tooltip */}
      <div
        className={`calendar-tooltip ${tooltip ? 'visible' : ''}`}
        id="calFloatingTooltip"
        role="tooltip"
        style={tooltip ? { left: `${tooltip.left}px`, top: `${tooltip.top}px` } : undefined}
      >
        {tooltip && (
          <>
            <div className="tooltip-date">{tooltip.readableDate}</div>
            <div className="tooltip-row">
              <span>Adherence:</span>
              <strong style={{ color: 'var(--text-main)' }}>{tooltip.adherenceDisplay}</strong>
            </div>
            <div className="tooltip-row">
              <span>Status:</span>
              <strong style={{ color: tooltip.statusColor }}>{tooltip.statusDisplay}</strong>
            </div>
          </>
        )}
      </div>
    </>
  );
}
