import React, { useState } from 'react';
import { Smile } from 'lucide-react';
import { getTodayDate } from '../../utils/dateUtils';
import { useToast } from '../../context/ToastContext';

const MOOD_OPTIONS = [
  { id: 'great', emoji: '😊', label: 'Great', title: 'Feeling Great' },
  { id: 'good', emoji: '🙂', label: 'Good', title: 'Feeling Good' },
  { id: 'neutral', emoji: '😐', label: 'Okay', title: 'Feeling Okay/Neutral' },
  { id: 'low', emoji: '😟', label: 'Low', title: 'Feeling Low/Fatigued' },
  { id: 'flareup', emoji: '😞', label: 'Pain', title: 'Experiencing Flare-up or Pain' },
];

const MOOD_LABELS = {
  great: '😊 Great',
  good: '🙂 Good',
  neutral: '😐 Okay',
  low: '😟 Low',
  flareup: '😞 Pain',
};

export default function MoodPicker({ todayMood, onSaveMood }) {
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);

  const handleSelectMood = async (moodVal) => {
    if (saving) return;
    setSaving(true);
    try {
      await onSaveMood({ mood: moodVal, date: getTodayDate() });
      showToast('Mood recorded for today!', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to save mood to server.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="dash-card">
      <div className="dash-card-header">
        <h2 className="dash-card-title">
          <Smile size={18} />
          <span>Today&apos;s Wellness &amp; Mood</span>
        </h2>
        <span
          id="moodLoggedStatus"
          style={{
            fontSize: '0.75rem',
            color: todayMood ? 'var(--primary-emerald)' : 'var(--primary-teal)',
          }}
        >
          {todayMood ? `Today: ${MOOD_LABELS[todayMood.mood] || todayMood.mood}` : 'Not logged yet'}
        </span>
      </div>

      <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 8 }}>
        How are you feeling today physically &amp; mentally?
      </p>

      <div className="mood-picker-row" id="moodPickerContainer">
        {MOOD_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            className={`mood-btn ${todayMood?.mood === opt.id ? 'selected' : ''}`}
            data-mood={opt.id}
            title={opt.title}
            onClick={() => handleSelectMood(opt.id)}
            disabled={saving}
          >
            <span className="mood-emoji">{opt.emoji}</span>
            <span className="mood-label">{opt.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
