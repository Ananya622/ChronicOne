import React, { useEffect } from 'react';
import { buildAchievements } from './AchievementsCard';

const MOOD_DISPLAY = {
  great: { emoji: '😊', label: 'Great' },
  good: { emoji: '🙂', label: 'Good' },
  neutral: { emoji: '😐', label: 'Okay' },
  low: { emoji: '😟', label: 'Low' },
  flareup: { emoji: '😞', label: 'Pain / Flare-up' },
};

export default function FeatureModals({
  activeModal,
  checkIns = [],
  moodRecords = [],
  streakStats,
  onClose,
}) {
  useEffect(() => {
    if (!activeModal) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [activeModal, onClose]);

  if (!activeModal || activeModal === 'profile' || activeModal === 'reminders') return null;

  const stats = streakStats || {
    currentStreak: 0,
    bestStreak: 0,
    graceDaysTotal: 2,
    graceDaysUsed: 0,
    graceDaysRemaining: 2,
    recoveryDays: 0,
  };

  let icon = '📊';
  let title = 'ChronicOne';
  let body = null;

  if (activeModal === 'recovery') {
    icon = '🔄';
    title = 'Recovery & Relapse Engine';
    let challengeStatus = '🟢 Stable Routine (No Active Relapse)';
    let challengeDesc =
      'Your streak is protected by rest allowances. If an unprotected missed day occurs, the 3-Day Recovery Challenge will activate automatically.';

    if (stats.relapse) {
      challengeStatus = '⚠️ Relapse Detected';
      challengeDesc =
        'Your streak was interrupted after exhausting grace days. Log 3 consecutive successful check-ins (≥50%) to complete recovery and unlock a +1 Recovery Bonus grace day.';
    } else if (stats.recoveryActive) {
      challengeStatus = `🔄 Recovery in Progress (${stats.recoveryDays} / 3 Days)`;
      const remaining = 3 - stats.recoveryDays;
      challengeDesc = `You have completed ${stats.recoveryDays} consecutive successful check-in${
        stats.recoveryDays === 1 ? '' : 's'
      }. Complete ${remaining} more to earn your +1 Recovery Bonus!`;
    } else if (stats.recoveryBonusAvailable) {
      challengeStatus = '🎉 Recovery Complete (+1 Bonus Ready)';
      challengeDesc =
        'You successfully conquered the 3-day recovery challenge! An extra recovery bonus grace day has been awarded to protect your active streak.';
    }

    body = (
      <div style={{ textAlign: 'left', marginTop: 10 }}>
        <div
          style={{
            padding: '10px 14px',
            borderRadius: 8,
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid var(--border-subtle)',
            marginBottom: 12,
          }}
        >
          <div
            style={{
              fontWeight: 700,
              color: 'var(--text-main)',
              fontSize: '0.9rem',
              marginBottom: 4,
            }}
          >
            {challengeStatus}
          </div>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>
            {challengeDesc}
          </p>
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 8,
            marginBottom: 12,
          }}
        >
          <div
            style={{
              padding: '8px 10px',
              background: 'rgba(13,148,136,0.08)',
              borderRadius: 6,
              border: '1px solid rgba(13,148,136,0.2)',
            }}
          >
            <div
              style={{
                fontSize: '0.7rem',
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
              }}
            >
              Recovery Progress
            </div>
            <strong style={{ color: 'var(--primary-teal)', fontSize: '1rem' }}>
              {stats.recoveryDays || 0} / 3 Days
            </strong>
          </div>
          <div
            style={{
              padding: '8px 10px',
              background: 'rgba(99,102,241,0.08)',
              borderRadius: 6,
              border: '1px solid rgba(99,102,241,0.2)',
            }}
          >
            <div
              style={{
                fontSize: '0.7rem',
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
              }}
            >
              Rest Days Left
            </div>
            <strong style={{ color: '#818CF8', fontSize: '1rem' }}>
              {stats.graceDaysRemaining} / {stats.graceDaysTotal || 2} Left
            </strong>
          </div>
        </div>
      </div>
    );
  } else if (activeModal === 'progress') {
    icon = '📊';
    title = 'Adherence Analytics & Progress';
    const totalLogs = checkIns.length;
    const avgAdherence =
      totalLogs > 0
        ? Math.round(
            (checkIns.reduce((a, b) => a + (b.dailyScore || 0), 0) / totalLogs) * 100
          )
        : 0;
    const fullLogs = checkIns.filter((h) => (h.classification || h.status) === 'FULL').length;

    body = (
      <div style={{ textAlign: 'left', marginTop: 10 }}>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 12 }}>
          Longitudinal habit adherence calculated directly from your MongoDB Atlas check-in
          history.
        </p>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 8,
            marginBottom: 10,
          }}
        >
          <div
            style={{
              padding: 10,
              background: 'rgba(255,255,255,0.03)',
              borderRadius: 8,
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div
              style={{
                fontSize: '0.7rem',
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
              }}
            >
              Total Check-ins
            </div>
            <strong style={{ fontSize: '1.2rem', color: 'var(--text-main)' }}>{totalLogs}</strong>
          </div>
          <div
            style={{
              padding: 10,
              background: 'rgba(255,255,255,0.03)',
              borderRadius: 8,
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div
              style={{
                fontSize: '0.7rem',
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
              }}
            >
              Average Adherence
            </div>
            <strong style={{ fontSize: '1.2rem', color: 'var(--primary-teal)' }}>
              {avgAdherence}%
            </strong>
          </div>
          <div
            style={{
              padding: 10,
              background: 'rgba(255,255,255,0.03)',
              borderRadius: 8,
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div
              style={{
                fontSize: '0.7rem',
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
              }}
            >
              Best Streak
            </div>
            <strong style={{ fontSize: '1.2rem', color: '#F59E0B' }}>
              {stats.bestStreak} Days
            </strong>
          </div>
          <div
            style={{
              padding: 10,
              background: 'rgba(255,255,255,0.03)',
              borderRadius: 8,
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div
              style={{
                fontSize: '0.7rem',
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
              }}
            >
              100% Full Days
            </div>
            <strong style={{ fontSize: '1.2rem', color: '#10B981' }}>{fullLogs}</strong>
          </div>
        </div>
      </div>
    );
  } else if (activeModal === 'achievements') {
    icon = '🏆';
    title = 'Achievements & Milestones';
    const list = buildAchievements(checkIns.length, stats);
    body = (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          textAlign: 'left',
          marginTop: 10,
        }}
      >
        {list.map((ach) => (
          <div
            key={ach.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 12px',
              background: 'rgba(255,255,255,0.03)',
              borderRadius: 8,
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: '1.5rem' }}>{ach.icon}</span>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-main)' }}>
                  {ach.name}
                </div>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{ach.desc}</div>
              </div>
            </div>
            <span
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                padding: '3px 8px',
                borderRadius: 12,
                background: ach.unlocked
                  ? 'rgba(16,185,129,0.15)'
                  : 'rgba(255,255,255,0.06)',
                color: ach.unlocked ? '#10B981' : 'var(--text-muted)',
              }}
            >
              {ach.unlocked ? '✓ Unlocked' : ach.progress}
            </span>
          </div>
        ))}
      </div>
    );
  } else if (activeModal === 'wellness') {
    icon = '😊';
    title = 'Wellness & Mood History';
    const recentMoods = moodRecords.slice(0, 7);

    body = (
      <div style={{ textAlign: 'left', marginTop: 8 }}>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 10 }}>
          Recent daily mood entries saved in MongoDB Atlas. Use the mood card on the dashboard to
          log or update today&apos;s mood.
        </p>
        {recentMoods.length === 0 ? (
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', padding: '8px 0' }}>
            No mood entries logged yet. Select how you feel on the dashboard to get started!
          </p>
        ) : (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              maxHeight: 240,
              overflowY: 'auto',
            }}
          >
            {recentMoods.map((m) => {
              const info = MOOD_DISPLAY[m.mood] || { emoji: '🙂', label: m.mood };
              return (
                <div
                  key={m.date}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    background: 'rgba(255,255,255,0.03)',
                    borderRadius: 8,
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    🗓️ {m.date}
                  </span>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)' }}>
                    {info.emoji} {info.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  } else if (activeModal === 'journal') {
    icon = '📖';
    title = 'Personal Health Journal & Symptoms';
    const notesHistory = checkIns
      .filter((h) => typeof h.notes === 'string' && h.notes.trim().length > 0)
      .slice(-5)
      .reverse();

    body =
      notesHistory.length === 0 ? (
        <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', padding: '12px 0' }}>
          No symptoms or reflections logged yet. Add your reflections during daily check-in!
        </p>
      ) : (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            maxHeight: 220,
            overflowY: 'auto',
            textAlign: 'left',
            marginTop: 8,
          }}
        >
          {notesHistory.map((entry) => (
            <div
              key={entry.date}
              style={{
                padding: '8px 12px',
                background: 'rgba(255,255,255,0.03)',
                borderRadius: 6,
                borderLeft: '3px solid var(--primary-teal)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.72rem',
                  color: 'var(--text-muted)',
                  marginBottom: 3,
                }}
              >
                <span>🗓️ {entry.date}</span>
                <span style={{ fontWeight: 700, color: 'var(--primary-teal)' }}>
                  {entry.classification || 'LOGGED'}
                </span>
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-main)' }}>
                &quot;{entry.notes.trim()}&quot;
              </div>
            </div>
          ))}
        </div>
      );
  }

  return (
    <div
      className="modal-overlay active"
      id="modalFeaturePreview"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '2.5rem', marginBottom: 8 }} id="previewFeatureIcon">
          {icon}
        </div>
        <h3 className="modal-title" style={{ marginBottom: 6 }} id="previewFeatureTitle">
          {title}
        </h3>
        <div
          style={{
            fontSize: '0.85rem',
            color: 'var(--text-muted)',
            marginBottom: 18,
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
          }}
          id="previewFeatureDesc"
        >
          {body}
        </div>
        <button
          type="button"
          className="welcome-cta-btn"
          id="btnCloseFeaturePreview"
          style={{ margin: '0 auto' }}
          onClick={onClose}
        >
          <span>Got it!</span>
        </button>
      </div>
    </div>
  );
}
