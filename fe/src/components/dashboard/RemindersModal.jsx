import React, { useEffect, useMemo, useState } from 'react';
import { Bell, X } from 'lucide-react';
import { HABIT_CATALOG, getEffectiveUserHabits } from '../../constants/conditions';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const DEFAULT_HABIT_TIMES = {
  medication: '08:00',
  exercise: '07:30',
  diet: '13:00',
  water: '10:00',
  sleep: '22:00',
};

export default function RemindersModal({ isOpen, onClose }) {
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();

  const [masterEnabled, setMasterEnabled] = useState(true);
  const [masterTime, setMasterTime] = useState('08:00');
  const [habitReminders, setHabitReminders] = useState({});
  const [notificationPrefs, setNotificationPrefs] = useState({
    inAppSummary: true,
    graceAlerts: true,
    recoveryMilestones: true,
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // Always include medication, exercise, diet plus any additional configured habits
  const reminderHabits = useMemo(() => {
    const core = ['medication', 'exercise', 'diet'];
    const configured = getEffectiveUserHabits(user);
    return Array.from(new Set([...core, ...configured]));
  }, [user]);

  useEffect(() => {
    if (!isOpen) return;
    const rs = user?.preferences?.reminderSettings || {};
    const defaultTime = rs.time || '08:00';
    const savedHabits = rs.habitReminders || {};

    const initialHabitState = {};
    reminderHabits.forEach((hId) => {
      const existing = savedHabits[hId];
      initialHabitState[hId] = {
        enabled: existing?.enabled ?? true,
        time: existing?.time || DEFAULT_HABIT_TIMES[hId] || defaultTime,
      };
    });

    const savedNotifs = rs.notificationPreferences || {};
    setMasterEnabled(rs.enabled ?? true);
    setMasterTime(defaultTime);
    setHabitReminders(initialHabitState);
    setNotificationPrefs({
      inAppSummary: savedNotifs.inAppSummary ?? true,
      graceAlerts: savedNotifs.graceAlerts ?? true,
      recoveryMilestones: savedNotifs.recoveryMilestones ?? true,
    });
    setError('');
  }, [isOpen, user, reminderHabits]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const updateHabitPref = (habitId, patch) => {
    setHabitReminders((prev) => ({
      ...prev,
      [habitId]: {
        ...(prev[habitId] || { enabled: true, time: masterTime }),
        ...patch,
      },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Preserve existing privacySettings so Reminders updates never overwrite Profile preferences
    const existingPrivacySettings = user?.preferences?.privacySettings || {
      shareWithCaregiver: false,
    };

    setSaving(true);
    try {
      await updateProfile({
        preferences: {
          reminderSettings: {
            enabled: masterEnabled,
            time: masterTime,
            habitReminders,
            notificationPreferences: notificationPrefs,
          },
          privacySettings: existingPrivacySettings,
        },
      });
      showToast('Reminder preferences saved to MongoDB Atlas!', 'success');
      onClose();
    } catch (err) {
      const msg = err.message || 'Failed to save reminder preferences.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="modal-overlay active"
      id="modalReminders"
      role="dialog"
      aria-modal="true"
      aria-labelledby="remindersModalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card">
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              className="user-avatar-circle"
              style={{ width: 32, height: 32, background: 'var(--primary-indigo)' }}
            >
              <Bell size={16} color="#FFFFFF" />
            </div>
            <div>
              <h3 className="modal-title" id="remindersModalTitle" style={{ marginBottom: 0 }}>
                Smart Reminders
              </h3>
              <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                Configure habit reminder times and notification preferences
              </p>
            </div>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            aria-label="Close Reminders Modal"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>

        <form id="formUserReminders" onSubmit={handleSubmit} noValidate>
          <div className="modal-scrollable-body">
            {error && (
              <div className="checkin-inline-error" role="alert">
                {error}
              </div>
            )}

            <div className="reminder-disclaimer-banner">
              Saved preferences only — automated push, SMS, or email notifications are not active
              in this version.
            </div>

            {/* Master Daily Check-in Reminder */}
            <div className="pref-section-box" style={{ marginBottom: 12 }}>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontWeight: 700,
                  fontSize: '0.84rem',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  id="prefReminderEnabled"
                  checked={masterEnabled}
                  onChange={(e) => setMasterEnabled(e.target.checked)}
                />
                <span>Enable Daily Check-in Reminder Preference</span>
              </label>
              <div
                style={{
                  marginTop: 8,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: '0.78rem',
                  color: 'var(--text-muted)',
                }}
              >
                <span>Default Preferred Time:</span>
                <input
                  type="time"
                  id="prefReminderTime"
                  value={masterTime}
                  onChange={(e) => setMasterTime(e.target.value)}
                  className="modal-input"
                  style={{ width: 'auto', padding: '4px 8px', fontSize: '0.8rem' }}
                />
              </div>
            </div>

            {/* Per-Habit Reminder Preferences */}
            <div className="modal-form-group">
              <div className="modal-label">Habit Reminder Preferences</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {reminderHabits.map((hId) => {
                  const meta = HABIT_CATALOG.find((h) => h.id === hId);
                  const state = habitReminders[hId] || { enabled: true, time: masterTime };
                  return (
                    <div key={hId} className="reminder-habit-row">
                      <label
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          fontSize: '0.82rem',
                          fontWeight: 600,
                          color: 'var(--text-main)',
                          cursor: 'pointer',
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={state.enabled}
                          disabled={!masterEnabled}
                          onChange={(e) =>
                            updateHabitPref(hId, { enabled: e.target.checked })
                          }
                        />
                        <span>
                          {meta ? meta.icon : '📌'} {meta ? meta.name : hId}
                        </span>
                      </label>
                      <input
                        type="time"
                        className="modal-input"
                        value={state.time}
                        disabled={!masterEnabled || !state.enabled}
                        onChange={(e) => updateHabitPref(hId, { time: e.target.value })}
                        style={{ width: 'auto', padding: '4px 8px', fontSize: '0.78rem' }}
                        aria-label={`${meta ? meta.name : hId} preferred reminder time`}
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Notification Preferences */}
            <div className="pref-section-box">
              <div className="modal-label" style={{ marginBottom: 8 }}>
                Notification Preferences
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <label className="reminder-notif-option">
                  <input
                    type="checkbox"
                    checked={notificationPrefs.inAppSummary}
                    onChange={(e) =>
                      setNotificationPrefs((p) => ({ ...p, inAppSummary: e.target.checked }))
                    }
                  />
                  <span>Daily adherence summary preference</span>
                </label>
                <label className="reminder-notif-option">
                  <input
                    type="checkbox"
                    checked={notificationPrefs.graceAlerts}
                    onChange={(e) =>
                      setNotificationPrefs((p) => ({ ...p, graceAlerts: e.target.checked }))
                    }
                  />
                  <span>Grace-day &amp; relapse alert preference</span>
                </label>
                <label className="reminder-notif-option">
                  <input
                    type="checkbox"
                    checked={notificationPrefs.recoveryMilestones}
                    onChange={(e) =>
                      setNotificationPrefs((p) => ({
                        ...p,
                        recoveryMilestones: e.target.checked,
                      }))
                    }
                  />
                  <span>Recovery milestone preference</span>
                </label>
              </div>
            </div>
          </div>

          <div className="modal-actions-footer">
            <button
              type="button"
              className="btn-sidebar-icon"
              style={{ flex: 'none', padding: '8px 18px' }}
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="welcome-cta-btn"
              id="btnSaveReminders"
              style={{ padding: '9px 22px' }}
              disabled={saving}
            >
              <span>{saving ? 'Saving...' : 'Save Reminders'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
