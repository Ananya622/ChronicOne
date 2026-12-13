import React from 'react';
import { Sparkles } from 'lucide-react';

export default function BehavioralInsightCard({ historyCount, streakStats }) {
  const stats = streakStats || { currentStreak: 0, bestStreak: 0, graceDaysUsed: 0 };

  let heading = '📈 Positive Daily Rhythm';
  let body = `You have completed ${historyCount} check-in log${
    historyCount === 1 ? '' : 's'
  }. Staying consistent with your chronic care routines builds long-term vitality.`;

  if (historyCount === 0) {
    heading = '🌱 Day 1: Welcome to ChronicOne!';
    body =
      "Today is Day 1 of your health journey. Select your completion levels for today's habits to establish your baseline streak.";
  } else if (stats.recoveryComplete && stats.recoveryBonusAvailable) {
    heading = '🎉 Recovery Achieved!';
    body =
      'Congratulations! You completed 3 consecutive recovery check-ins and earned a +1 Recovery Bonus grace day.';
  } else if (stats.recoveryActive) {
    heading = `🔄 Recovery in Progress (${stats.recoveryDays}/3)`;
    const remaining = 3 - stats.recoveryDays;
    body = `You're getting back on track! Complete ${remaining} more consecutive successful check-in${
      remaining === 1 ? '' : 's'
    } to achieve recovery and unlock your +1 Recovery Bonus.`;
  } else if (stats.relapse) {
    heading = '⚠️ Relapse Detected';
    body =
      'Your recent adherence streak was interrupted. Complete 3 consecutive successful check-ins to rebuild your routine and earn a recovery bonus.';
  } else if (stats.currentStreak >= 7) {
    heading = '🔥 Outstanding Consistency';
    body = `Exceptional adherence! You have sustained your health habits for ${stats.currentStreak} consecutive days.`;
  } else if (stats.graceDaysUsed > 0) {
    heading = '🛡️ Grace Day Utilized';
    body =
      "You recently took a planned rest day. Your streak remains protected and ready for today's routines.";
  }

  return (
    <div className="insight-card">
      <div className="insight-icon-bubble">
        <Sparkles size={18} />
      </div>
      <div>
        <div className="insight-text-heading" id="insightHeading">
          {heading}
        </div>
        <p className="insight-text-body" id="insightBody">
          {body}
        </p>
      </div>
    </div>
  );
}
