import React, { useEffect, useState } from 'react';
import { Moon, Sun, User as UserIcon, X } from 'lucide-react';
import {
  HABIT_CATALOG,
  ONBOARDING_CONDITION_OPTIONS,
  getEffectiveUserHabits,
} from '../../constants/conditions';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function ProfileModal({ isOpen, onClose }) {
  const { user, activeTheme, toggleTheme, updateProfile } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [selectedConditions, setSelectedConditions] = useState([]);
  const [customCondition, setCustomCondition] = useState('');
  const [selectedHabits, setSelectedHabits] = useState([]);
  const [shareCaregiver, setShareCaregiver] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const rawConds = Array.isArray(user?.conditions) ? user.conditions : [];
    const customEntry = rawConds.find((c) => typeof c === 'string' && c.startsWith('custom:'));
    const normalizedConds = rawConds.map((c) =>
      typeof c === 'string' && c.startsWith('custom:') ? 'other' : c
    );

    setName(user?.name || '');
    setSelectedConditions(Array.from(new Set(normalizedConds)));
    setCustomCondition(customEntry ? customEntry.replace('custom:', '') : '');
    setSelectedHabits(getEffectiveUserHabits(user));
    setShareCaregiver(user?.preferences?.privacySettings?.shareWithCaregiver ?? false);
    setError('');
  }, [isOpen, user]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleCondition = (condId) => {
    if (condId === 'prefer_not_to_say') {
      setSelectedConditions(['prefer_not_to_say']);
      return;
    }
    setSelectedConditions((prev) => {
      const clean = prev.filter((c) => c !== 'prefer_not_to_say');
      return clean.includes(condId) ? clean.filter((c) => c !== condId) : [...clean, condId];
    });
  };

  const toggleHabit = (habitId) => {
    setSelectedHabits((prev) =>
      prev.includes(habitId) ? prev.filter((h) => h !== habitId) : [...prev, habitId]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedName = name.trim();
    if (trimmedName.length < 2 || trimmedName.length > 100) {
      setError('Display name must be between 2 and 100 characters long.');
      return;
    }

    if (selectedHabits.length === 0) {
      setError('Please keep at least one habit selected to track.');
      return;
    }

    const resolvedConditions = selectedConditions.map((c) => {
      if (c === 'other') {
        const trimmedCustom = customCondition.trim();
        return trimmedCustom ? `custom:${trimmedCustom}` : 'other';
      }
      return c;
    });

    // Preserve existing reminderSettings so Profile updates never overwrite Reminders
    const existingReminderSettings = user?.preferences?.reminderSettings || {
      enabled: true,
      time: '08:00',
    };

    setSaving(true);
    try {
      await updateProfile({
        name: trimmedName,
        conditions: resolvedConditions,
        habits: selectedHabits,
        preferences: {
          reminderSettings: existingReminderSettings,
          privacySettings: { shareWithCaregiver: shareCaregiver },
        },
      });
      showToast('Profile updated in MongoDB Atlas!', 'success');
      onClose();
    } catch (err) {
      const msg = err.message || 'Failed to save profile.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="modal-overlay active"
      id="modalProfile"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profileModalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card">
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              className="user-avatar-circle"
              style={{ width: 32, height: 32, background: 'var(--primary-teal)' }}
            >
              <UserIcon size={16} color="#FFFFFF" />
            </div>
            <div>
              <h3 className="modal-title" id="profileModalTitle" style={{ marginBottom: 0 }}>
                Profile &amp; Account
              </h3>
              <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                Manage your personal details, conditions, and account preferences
              </p>
            </div>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            aria-label="Close Profile Modal"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>

        <form id="formUserProfile" onSubmit={handleSubmit} noValidate>
          <div className="modal-scrollable-body">
            {error && (
              <div className="checkin-inline-error" role="alert">
                {error}
              </div>
            )}

            <div className="modal-form-group">
              <label className="modal-label" htmlFor="profileNameInput">
                Display Name
              </label>
              <input
                type="text"
                id="profileNameInput"
                className="modal-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="modal-form-group">
              <label className="modal-label" htmlFor="profileEmailReadonly">
                Email Address
              </label>
              <input
                type="email"
                id="profileEmailReadonly"
                className="modal-input"
                value={user?.email || ''}
                readOnly
                style={{ opacity: 0.75, cursor: 'not-allowed' }}
              />
            </div>

            <div className="modal-form-group">
              <div className="modal-label">Managed Health Conditions</div>
              <div className="profile-chips-grid">
                {ONBOARDING_CONDITION_OPTIONS.map((c) => {
                  const active = selectedConditions.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      className={`profile-chip-btn ${active ? 'selected' : ''}`}
                      onClick={() => toggleCondition(c.id)}
                    >
                      {c.title}
                    </button>
                  );
                })}
              </div>
              {selectedConditions.includes('other') && (
                <input
                  type="text"
                  className="modal-input"
                  style={{ marginTop: 8 }}
                  placeholder="Custom condition name"
                  value={customCondition}
                  onChange={(e) => setCustomCondition(e.target.value)}
                />
              )}
            </div>

            <div className="modal-form-group">
              <div className="modal-label">Tracked Daily Habits</div>
              <div className="profile-chips-grid">
                {HABIT_CATALOG.map((h) => {
                  const active = selectedHabits.includes(h.id);
                  return (
                    <button
                      key={h.id}
                      type="button"
                      className={`profile-chip-btn ${active ? 'selected' : ''}`}
                      onClick={() => toggleHabit(h.id)}
                    >
                      {h.icon} {h.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Account-related Preferences */}
            <div className="pref-section-box">
              <div className="modal-label" style={{ marginBottom: 8 }}>
                Account Preferences
              </div>

              <div className="pref-row-between" style={{ marginBottom: 10 }}>
                <div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-main)' }}>
                    Appearance Theme
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                    {activeTheme === 'light' ? 'Warm Porcelain Light' : 'Dark Luxe'}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-add-reading"
                  onClick={toggleTheme}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                >
                  {activeTheme === 'light' ? <Moon size={13} /> : <Sun size={13} />}
                  <span>Switch to {activeTheme === 'light' ? 'Dark' : 'Light'}</span>
                </button>
              </div>

              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontWeight: 700,
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  id="prefShareCaregiver"
                  checked={shareCaregiver}
                  onChange={(e) => setShareCaregiver(e.target.checked)}
                />
                <span>Share Adherence with Caregiver (Saved Preference)</span>
              </label>
              <p style={{ fontSize: '0.7rem', color: 'var(--text-subtle)', margin: '4px 0 0 24px' }}>
                Saved preference only — caregiver view-only sharing is not active yet.
              </p>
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
              id="btnSaveProfile"
              style={{ padding: '9px 22px' }}
              disabled={saving}
            >
              <span>{saving ? 'Saving...' : 'Save Profile'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
