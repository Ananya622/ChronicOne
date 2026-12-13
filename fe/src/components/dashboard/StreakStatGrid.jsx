import React from 'react';

export default function StreakStatGrid({ streakStats, todayCheckIn, historyCount, totalHabits }) {
  const stats = streakStats || {
    currentStreak: 0,
    bestStreak: 0,
    graceDaysUsed: 0,
    graceDaysRemaining: 2,
    status: 'INITIAL',
    statusLabel: '🌱 Not started',
  };

  const isSuccessDay1 =
    todayCheckIn &&
    (todayCheckIn.classification === 'FULL' || todayCheckIn.classification === 'PARTIAL');

  let badgeText = stats.statusLabel;
  let badgeClass = `status-badge ${stats.status ? stats.status.toLowerCase() : 'initial'}`;
  if (historyCount === 0) {
    badgeText = '🌱 Day 1 (Pending Check-in)';
    badgeClass = 'status-badge initial';
  } else if (historyCount === 1 && isSuccessDay1) {
    badgeText = '🔥 Day 1 Complete!';
    badgeClass = 'status-badge stable';
  }

  const adherencePercent = todayCheckIn ? Math.round(todayCheckIn.dailyScore * 100) : 0;

  return (
    <section className="metrics-stat-grid" aria-label="Streak and Adherence Metrics">
      {/* 1. Current Streak */}
      <div className="stat-card">
        <div className="stat-card-header">
          <span className="stat-title">Current Streak</span>
          <span className="stat-icon">🔥</span>
        </div>
        <div className="stat-value-large" id="statCurrentStreak">
          {stats.currentStreak} day{stats.currentStreak === 1 ? '' : 's'}
        </div>
        <div className="stat-subtext" id="statStreakStatusSubtext">
          <span className={badgeClass} id="statStreakBadge">
            {badgeText}
          </span>
        </div>
      </div>

      {/* 2. Best Streak */}
      <div className="stat-card">
        <div className="stat-card-header">
          <span className="stat-title">Best Streak</span>
          <span className="stat-icon">🏆</span>
        </div>
        <div className="stat-value-large" id="statBestStreak">
          {stats.bestStreak} day{stats.bestStreak === 1 ? '' : 's'}
        </div>
        <div className="stat-subtext">
          <span>Personal record consistency</span>
        </div>
      </div>

      {/* 3. Grace Days */}
      <div className="stat-card">
        <div className="stat-card-header">
          <span className="stat-title">Grace Days</span>
          <span className="stat-icon">🛡️</span>
        </div>
        <div className="stat-value-large" id="statGraceDays">
          {stats.recoveryBonusAvailable
            ? `${stats.graceDaysUsed} / 2 (+1 Bonus)`
            : `${stats.graceDaysUsed} / 2 used`}
        </div>
        <div className="stat-subtext" id="statGraceSubtext">
          {stats.recoveryBonusAvailable ? (
            <span style={{ color: '#10B981' }}>🎉 Recovery Achieved • 🛡️ +1 Bonus Ready</span>
          ) : stats.recoveryActive ? (
            <span style={{ color: '#F59E0B' }}>
              🔄 Recovery in Progress ({stats.recoveryDays} / 3)
            </span>
          ) : stats.relapse ? (
            <span style={{ color: '#EF4444' }}>⚠️ Relapse detected • Grace exhausted</span>
          ) : stats.graceUsedToday ? (
            <span style={{ color: '#F59E0B' }}>🛡️ Grace day used to protect streak</span>
          ) : (
            <span>
              {stats.graceDaysRemaining} rest allowance{stats.graceDaysRemaining === 1 ? '' : 's'}{' '}
              left
            </span>
          )}
        </div>
      </div>

      {/* 4. Today's Adherence */}
      <div className="stat-card">
        <div className="stat-card-header">
          <span className="stat-title">Today&apos;s Adherence</span>
          <span className="stat-icon">📊</span>
        </div>
        <div className="stat-value-large" id="statTodayAdherence">
          {adherencePercent}%
        </div>
        <div className="stat-subtext" id="statAdherenceSubtext">
          <span>
            {todayCheckIn
              ? `Classification: ${todayCheckIn.classification}`
              : historyCount === 0
              ? 'Day 1 • Not logged yet'
              : `0 of ${totalHabits} habit${totalHabits === 1 ? '' : 's'} logged`}
          </span>
        </div>
      </div>
    </section>
  );
}
