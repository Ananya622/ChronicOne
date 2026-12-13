import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { APP_TIMEZONE } from '../../utils/dateUtils';
import DailyCheckInForm from './DailyCheckInForm';

export default function DailyCheckInModal({
  isOpen,
  userHabits,
  todayCheckIn,
  targetHabitId,
  onSubmitCheckIn,
  onClose,
}) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const formattedDate = new Date().toLocaleDateString('en-US', {
    timeZone: APP_TIMEZONE,
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div
      className="modal-overlay active"
      id="modalQuickCheckin"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modalCheckinTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <h3 className="modal-title" id="modalCheckinTitle">
              Daily Health Check-in
            </h3>
            <div
              id="modalCheckinDateLabel"
              style={{
                fontSize: '0.78rem',
                fontWeight: 700,
                color: 'var(--primary-teal)',
                marginTop: 2,
              }}
            >
              {formattedDate}
            </div>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            id="btnCloseCheckinModal"
            aria-label="Close Daily Check-in Modal"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>

        <DailyCheckInForm
          userHabits={userHabits}
          todayCheckIn={todayCheckIn}
          targetHabitId={targetHabitId}
          onSubmitCheckIn={onSubmitCheckIn}
          onSuccess={onClose}
          onCancel={onClose}
        />
      </div>
    </div>
  );
}
