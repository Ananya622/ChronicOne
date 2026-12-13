import React, { useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { HABIT_CATALOG } from '../../constants/conditions';
import { COMPLETION_LEVELS, calculateDailyScore, classifyDay } from '../../utils/checkInUtils';
import { getTodayDate } from '../../utils/dateUtils';
import { useToast } from '../../context/ToastContext';

const CLASS_BADGE_MAP = {
  FULL: { text: 'Full Adherence', className: 'status-badge stable' },
  PARTIAL: { text: 'Partial Adherence', className: 'status-badge warning' },
  LOW: { text: 'Low Adherence', className: 'status-badge recovery' },
  MISSED: { text: 'Missed Day', className: 'status-badge initial' },
};

export default function DailyCheckInForm({
  userHabits = [],
  todayCheckIn = null,
  targetHabitId = null,
  onSubmitCheckIn,
  onSuccess,
  onCancel,
}) {
  const { showToast } = useToast();
  const [habitValues, setHabitValues] = useState({});
  const [notes, setNotes] = useState('');
  const [validationError, setValidationError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [highlightedHabit, setHighlightedHabit] = useState(null);
  const rowRefs = useRef({});
  const hasEditedRef = useRef(false);

  // Sync controlled state when modal opens or today's existing check-in loads (unless user already edited)
  useEffect(() => {
    if (hasEditedRef.current) return;
    const initialValues = {};
    const existingHabits = todayCheckIn?.habits || {};
    userHabits.forEach((hId) => {
      if (existingHabits[hId] !== undefined && existingHabits[hId] !== null) {
        initialValues[hId] = Number(existingHabits[hId]);
      } else {
        initialValues[hId] = null;
      }
    });
    setHabitValues(initialValues);
    setNotes(typeof todayCheckIn?.notes === 'string' ? todayCheckIn.notes : '');
    setValidationError('');
  }, [userHabits, todayCheckIn]);

  // Scroll & highlight target habit when opened from a specific habit row
  useEffect(() => {
    if (!targetHabitId) return;
    setHighlightedHabit(targetHabitId);
    const el = rowRefs.current[targetHabitId];
    if (el && typeof el.scrollIntoView === 'function') {
      setTimeout(() => {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 80);
    }
    const timer = setTimeout(() => setHighlightedHabit(null), 2000);
    return () => clearTimeout(timer);
  }, [targetHabitId]);

  const liveStats = useMemo(() => {
    const selectedEntries = userHabits
      .map((hId) => [hId, habitValues[hId]])
      .filter(([, val]) => val !== null && val !== undefined);

    const selectedCount = selectedEntries.length;
    if (userHabits.length === 0 || selectedCount === 0) {
      return {
        percent: 0,
        badgeText: 'Not logged',
        badgeClass: 'status-badge initial',
      };
    }

    if (selectedCount < userHabits.length) {
      const sum = selectedEntries.reduce((acc, [, v]) => acc + Number(v || 0), 0);
      return {
        percent: Math.round((sum / selectedCount) * 100),
        badgeText: `${selectedCount} of ${userHabits.length} selected`,
        badgeClass: 'status-badge warning',
      };
    }

    const fullMap = Object.fromEntries(selectedEntries);
    const dailyScore = calculateDailyScore(fullMap);
    const classification = classifyDay(dailyScore);
    const info = CLASS_BADGE_MAP[classification] || {
      text: classification,
      className: 'status-badge initial',
    };

    return {
      percent: Math.round(dailyScore * 100),
      badgeText: info.text,
      badgeClass: info.className,
    };
  }, [userHabits, habitValues]);

  const handleSelectLevel = (habitId, value) => {
    hasEditedRef.current = true;
    setHabitValues((prev) => ({
      ...prev,
      [habitId]: value,
    }));
    if (validationError) setValidationError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');

    if (userHabits.length === 0) {
      const msg = 'No habits configured to check in.';
      setValidationError(msg);
      showToast(msg, 'error');
      return;
    }

    const validatedHabits = {};
    for (let i = 0; i < userHabits.length; i++) {
      const hId = userHabits[i];
      const val = habitValues[hId];
      if (val === null || val === undefined || !Number.isFinite(Number(val)) || val < 0 || val > 1) {
        const msg = 'Please select a completion percentage for every habit.';
        setValidationError(msg);
        showToast(msg, 'error');
        return;
      }
      validatedHabits[hId] = Math.round(Number(val) * 100) / 100;
    }

    setSubmitting(true);
    try {
      const today = getTodayDate();
      const res = await onSubmitCheckIn({
        date: today,
        habits: validatedHabits,
        notes: notes.trim(),
      });

      const savedScore =
        res?.checkIn?.dailyScore ?? calculateDailyScore(validatedHabits);
      const savedClassification =
        res?.checkIn?.classification ?? classifyDay(savedScore);

      if (savedClassification === 'FULL') {
        try {
          confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
        } catch (err) {
          // Ignore confetti error in headless/non-canvas environments
        }
      }

      showToast(
        `Today's check-in saved! (${Math.round(savedScore * 100)}% - ${savedClassification})`,
        'success'
      );
      if (onSuccess) onSuccess(res);
    } catch (err) {
      const msg = err.message || 'Failed to save check-in to server.';
      setValidationError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form id="formCheckinModal" onSubmit={handleSubmit} noValidate>
      <div className="modal-scrollable-body">
        <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: 12 }}>
          How much of each habit did you complete today?
        </p>

        {validationError && (
          <div className="checkin-inline-error" role="alert">
            {validationError}
          </div>
        )}

        <div
          id="modalHabitsChecklist"
          style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}
        >
          {userHabits.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                padding: 16,
                color: 'var(--text-muted)',
                fontSize: '0.86rem',
              }}
            >
              No habits selected yet. Please complete onboarding first.
            </div>
          ) : (
            userHabits.map((hId) => {
              const meta = HABIT_CATALOG.find((h) => h.id === hId);
              const currentValue = habitValues[hId];
              const hasValue = currentValue !== null && currentValue !== undefined;

              return (
                <div
                  key={hId}
                  ref={(el) => {
                    rowRefs.current[hId] = el;
                  }}
                  className={`habit-checkin-row ${highlightedHabit === hId ? 'highlight-edit' : ''}`}
                  data-habit-row={hId}
                >
                  <div className="habit-checkin-header">
                    <span>
                      {meta ? meta.icon : '📌'} {meta ? meta.name : hId}
                    </span>
                    <span
                      className="habit-current-percent"
                      id={`pct_${hId}`}
                      style={{ color: 'var(--primary-teal)', fontSize: '0.8rem' }}
                    >
                      {hasValue ? `${Math.round(currentValue * 100)}%` : '--'}
                    </span>
                  </div>
                  <div className="habit-options-group" data-habit-id={hId}>
                    {COMPLETION_LEVELS.map((lvl) => {
                      const isActive = hasValue && Math.abs(currentValue - lvl.value) < 0.01;
                      return (
                        <button
                          key={lvl.label}
                          type="button"
                          className={`habit-opt-btn ${isActive ? 'active' : ''}`}
                          data-val={lvl.value}
                          onClick={() => handleSelectLevel(hId, lvl.value)}
                        >
                          {lvl.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {userHabits.length > 0 && (
          <div className="modal-live-score-card" id="modalLiveScoreCard">
            <div>
              <div
                style={{
                  fontSize: '0.7rem',
                  color: 'var(--text-muted)',
                  textTransform: 'uppercase',
                  fontWeight: 700,
                  letterSpacing: '0.05em',
                }}
              >
                Today&apos;s Adherence
              </div>
              <strong
                id="modalLiveScoreText"
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '1.25rem',
                  fontWeight: 800,
                  color: 'var(--text-main)',
                }}
              >
                {liveStats.percent}%
              </strong>
            </div>
            <span
              id="modalLiveStatusBadge"
              className={liveStats.badgeClass}
              style={{ fontSize: '0.72rem', padding: '4px 10px' }}
            >
              {liveStats.badgeText}
            </span>
          </div>
        )}

        <div className="modal-form-group" style={{ marginBottom: 4 }}>
          <label className="modal-label" htmlFor="modalCheckinNotes">
            Symptoms or Notes (Optional)
          </label>
          <input
            type="text"
            id="modalCheckinNotes"
            className="modal-input"
            placeholder="e.g., Felt tired today and had mild headache."
            value={notes}
            maxLength={1000}
            onChange={(e) => {
              hasEditedRef.current = true;
              setNotes(e.target.value);
            }}
          />
        </div>
      </div>

      <div className="modal-actions-footer">
        <button
          type="button"
          className="btn-sidebar-icon"
          id="btnCancelCheckin"
          style={{ flex: 'none', padding: '8px 18px' }}
          onClick={onCancel}
          disabled={submitting}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="welcome-cta-btn"
          style={{ padding: '9px 22px' }}
          disabled={submitting}
        >
          <span>{submitting ? 'Saving...' : "Save Today's Check-in"}</span>
        </button>
      </div>
    </form>
  );
}
