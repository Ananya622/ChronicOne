import React, { useEffect } from 'react';
import { Activity, Calendar as CalendarIcon, CheckSquare, FileText, Smile, X } from 'lucide-react';
import { MONTH_NAMES } from '../../utils/dateUtils';
import { HABIT_CATALOG } from '../../constants/conditions';
import { BIOMARKER_DEFINITIONS } from '../../constants/biomarkers';
import { normalizeCheckIn } from '../../utils/checkInUtils';

export default function DayDetailsModal({
  selectedDay,
  userHabits = [],
  healthRecords = [],
  moodRecords = [],
  onClose,
}) {
  useEffect(() => {
    if (!selectedDay) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [selectedDay, onClose]);

  if (!selectedDay) return null;

  const { dateStr, day, month, year } = selectedDay;
  const checkIn = normalizeCheckIn(selectedDay.checkIn, userHabits);
  const readableDate = `${MONTH_NAMES[month]} ${day}, ${year}`;

  const dateHealthRecords = healthRecords.filter((r) => r.date === dateStr);
  const dateMoodRecord = moodRecords.find((m) => m.date === dateStr);

  const renderCheckInBody = () => {
    if (!checkIn) {
      return (
        <div className="day-details-container">
          <div className="day-summary-banner">
            <div>
              <div className="day-adherence-num">--</div>
              <div className="day-adherence-label">No Adherence Data</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span className="status-badge initial">No Check-in</span>
            </div>
          </div>

          <div className="day-empty-box">
            <div className="day-empty-icon">🌱</div>
            <div className="day-empty-title">No Check-in Recorded</div>
            <div className="day-empty-desc">
              No habit check-in was logged for {readableDate}. Log your habits on the dashboard to
              build your daily adherence history.
            </div>
          </div>

          {dateHealthRecords.length > 0 && (
            <div className="day-section-card" style={{ marginTop: 12, width: '100%' }}>
              <div className="day-section-header">
                <Activity size={14} style={{ color: 'var(--primary-teal)' }} />
                <span>Recorded Biomarkers</span>
              </div>
              <div className="day-chips-grid">
                {dateHealthRecords.map((h) => {
                  const def = BIOMARKER_DEFINITIONS[h.type];
                  return (
                    <div key={`${h.type}-${h.date}`} className="day-chip-pill">
                      <span className="day-chip-label">{def ? def.name : h.type}</span>
                      <span className="day-chip-value">
                        {h.value} {h.unit || ''}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {dateMoodRecord && (
            <div className="day-section-card">
              <div className="day-section-header">
                <Smile size={14} style={{ color: 'var(--primary-teal)' }} />
                <span>Wellness &amp; Mood</span>
              </div>
              <div className="day-chips-grid">
                <div className="day-chip-pill">
                  <span className="day-chip-label">Daily Mood</span>
                  <span className="day-chip-value">
                    {dateMoodRecord.mood || dateMoodRecord.score || 'Recorded'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      );
    }

    const classification = checkIn.classification || checkIn.status || 'FULL';
    const adherencePct = Math.round(
      (checkIn.dailyScore !== undefined ? checkIn.dailyScore : 1) * 100
    );
    const habitsData = checkIn.habits || {};

    let badgeClass = 'stable';
    let statusLabel = 'Full Adherence';
    if (classification === 'PARTIAL') {
      badgeClass = 'warning';
      statusLabel = 'Partial Adherence';
    } else if (classification === 'LOW') {
      badgeClass = 'warning';
      statusLabel = 'Low Adherence';
    } else if (classification === 'MISSED') {
      badgeClass = 'recovery';
      statusLabel = 'Missed Routine';
    }

    const rawKeys = Object.keys(habitsData).length > 0 ? Object.keys(habitsData) : userHabits;
    const habitKeys = Array.from(new Set(rawKeys));

    return (
      <div className="day-details-container">
        <div className="day-summary-banner">
          <div>
            <div className="day-adherence-num">{adherencePct}%</div>
            <div className="day-adherence-label">Overall Adherence</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span className={`status-badge ${badgeClass}`}>{statusLabel}</span>
          </div>
        </div>

        <div className="day-section-card">
          <div className="day-section-header">
            <CheckSquare size={14} style={{ color: 'var(--primary-teal)' }} />
            <span>Habit Adherence Breakdown</span>
          </div>
          <div className="day-habits-list">
            {habitKeys.length === 0 ? (
              <div className="day-notes-empty">No habit details recorded for this date.</div>
            ) : (
              habitKeys.map((hId) => {
                const meta = HABIT_CATALOG.find((h) => h.id === hId);
                const habitName = meta
                  ? meta.name
                  : hId.charAt(0).toUpperCase() + hId.slice(1).replace('_', ' ');
                const habitIcon = meta ? meta.icon : '📌';
                const rawVal = habitsData[hId];

                let pctDisplay = 'Not recorded';
                let badgeStyleClass = '';

                if (rawVal !== undefined && rawVal !== null) {
                  const num = Number(rawVal);
                  const numericPct = Number.isFinite(num)
                    ? Math.min(100, Math.max(0, Math.round(num * 100)))
                    : 0;
                  pctDisplay = `${numericPct}%`;
                  if (numericPct === 100) badgeStyleClass = 'full';
                  else if (numericPct >= 50) badgeStyleClass = 'partial';
                  else if (numericPct > 0) badgeStyleClass = 'low';
                  else badgeStyleClass = 'missed';
                }

                return (
                  <div key={hId} className="day-habit-row">
                    <div className="day-habit-info">
                      <span>{habitIcon}</span>
                      <span>{habitName}</span>
                    </div>
                    <span className={`day-habit-pct-badge ${badgeStyleClass}`}>{pctDisplay}</span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="day-section-card">
          <div className="day-section-header">
            <FileText size={14} style={{ color: 'var(--primary-teal)' }} />
            <span>Daily Notes &amp; Reflections</span>
          </div>
          {typeof checkIn.notes === 'string' && checkIn.notes.trim() ? (
            <div className="day-notes-box">&quot;{checkIn.notes.trim()}&quot;</div>
          ) : (
            <div className="day-notes-empty">No notes added for this day.</div>
          )}
        </div>

        {dateHealthRecords.length > 0 && (
          <div className="day-section-card">
            <div className="day-section-header">
              <Activity size={14} style={{ color: 'var(--primary-teal)' }} />
              <span>Health Biomarkers</span>
            </div>
            <div className="day-chips-grid">
              {dateHealthRecords.map((h) => {
                const def = BIOMARKER_DEFINITIONS[h.type];
                const name = def ? def.name : h.type;
                const icon = def ? def.icon : '🩺';
                return (
                  <div key={`${h.type}-${h.date}`} className="day-chip-pill">
                    <span className="day-chip-label">
                      {icon} {name}
                    </span>
                    <span className="day-chip-value">
                      {h.value} {h.unit || ''}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {dateMoodRecord && (
          <div className="day-section-card">
            <div className="day-section-header">
              <Smile size={14} style={{ color: 'var(--primary-teal)' }} />
              <span>Wellness &amp; Mood</span>
            </div>
            <div className="day-chips-grid">
              <div className="day-chip-pill">
                <span className="day-chip-label">Daily Mood</span>
                <span className="day-chip-value">
                  {dateMoodRecord.mood || dateMoodRecord.score || 'Recorded'}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      className="modal-overlay active"
      id="modalDayDetails"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dayDetailsDateTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card modal-card-day-details">
        <div className="modal-header">
          <div
            className="modal-title-wrap"
            style={{ display: 'flex', alignItems: 'center', gap: 10 }}
          >
            <div
              className="user-avatar-circle"
              style={{
                width: 32,
                height: 32,
                fontSize: '0.8rem',
                background: 'var(--primary-teal)',
              }}
            >
              <CalendarIcon size={16} color="#FFFFFF" />
            </div>
            <div>
              <h2
                className="modal-title"
                id="dayDetailsDateTitle"
                style={{ fontSize: '1.15rem', marginBottom: 0 }}
              >
                {readableDate}
              </h2>
              <p
                className="modal-subtitle"
                id="dayDetailsSubtitle"
                style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}
              >
                Daily Adherence &amp; Habit Record
              </p>
            </div>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            id="btnCloseDayDetails"
            aria-label="Close Modal"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-scrollable-body" id="dayDetailsContent">
          {renderCheckInBody()}
        </div>
      </div>
    </div>
  );
}
