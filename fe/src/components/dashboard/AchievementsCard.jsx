import React from 'react';
import { Award } from 'lucide-react';

export function buildAchievements(historyCount, streakStats) {
  const bestStreak = streakStats?.bestStreak || 0;
  const graceDaysUsed = streakStats?.graceDaysUsed || 0;

  return [
    {
      id: 'first_checkin',
      name: 'First Step',
      icon: '🏅',
      desc: 'Complete your very first daily check-in',
      unlocked: historyCount >= 1,
      progress: `${Math.min(1, historyCount)} / 1 log`,
    },
    {
      id: 'streak_3',
      name: '3-Day Momentum',
      icon: '🔥',
      desc: 'Maintain an active habit streak for 3 consecutive days',
      unlocked: bestStreak >= 3,
      progress: `${Math.min(3, bestStreak)} / 3 days`,
    },
    {
      id: 'grace_user',
      name: 'Grace Master',
      icon: '🛡️',
      desc: 'Protect your streak using an authentic grace rest day',
      unlocked: graceDaysUsed > 0,
      progress: graceDaysUsed > 0 ? 'Unlocked' : '0 / 1 used',
    },
    {
      id: 'streak_7',
      name: '7-Day Champion',
      icon: '🏆',
      desc: 'Sustain your chronic care routines for a full week',
      unlocked: bestStreak >= 7,
      progress: `${Math.min(7, bestStreak)} / 7 days`,
    },
  ];
}

export default function AchievementsCard({ historyCount, streakStats, onViewAll }) {
  const achievements = buildAchievements(historyCount, streakStats).slice(0, 3);

  return (
    <div className="dash-card">
      <div className="dash-card-header">
        <h2 className="dash-card-title">
          <Award size={18} />
          <span>Achievements Preview</span>
        </h2>
        <button
          type="button"
          className="btn-add-reading"
          id="btnViewAllAchievements"
          onClick={onViewAll}
        >
          All Badges →
        </button>
      </div>

      <div className="achievements-preview-grid" id="achievementsPreviewContainer">
        {achievements.map((ach) => (
          <div key={ach.id} className="achievement-pill-item">
            <span className="achievement-icon">{ach.icon}</span>
            <div className="achievement-info">
              <span className="achievement-title">{ach.name}</span>
              <span className={`achievement-status-tag ${ach.unlocked ? 'unlocked' : ''}`}>
                {ach.unlocked ? '✓ Unlocked' : ach.progress}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
