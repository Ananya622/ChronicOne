import React, { useMemo } from 'react';
import { BarChart3 } from 'lucide-react';
import { MONTH_NAMES } from '../../utils/dateUtils';
import { normalizeCheckIn } from '../../utils/checkInUtils';

export default function MonthlySummaryCard({ checkIns = [], userHabits = [], year, month }) {
  const summary = useMemo(() => {
    const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}`;
    const monthRecords = checkIns
      .filter((c) => c.date && c.date.startsWith(monthPrefix))
      .map((c) => normalizeCheckIn(c, userHabits));

    let fullCount = 0;
    let partialCount = 0;
    let lowCount = 0;
    let missedCount = 0;
    let scoreSum = 0;

    monthRecords.forEach((r) => {
      const cls = r.classification || r.status;
      if (cls === 'FULL') fullCount++;
      else if (cls === 'PARTIAL') partialCount++;
      else if (cls === 'LOW') lowCount++;
      else if (cls === 'MISSED') missedCount++;
      scoreSum += Number(r.dailyScore) || 0;
    });

    const totalCheckIns = monthRecords.length;
    const avgMonthlyAdherence =
      totalCheckIns > 0 ? Math.round((scoreSum / totalCheckIns) * 100) : 0;

    return {
      totalCheckIns,
      fullCount,
      partialCount,
      lowCount,
      missedCount,
      avgMonthlyAdherence,
    };
  }, [checkIns, userHabits, year, month]);

  const renderSupportiveMessage = () => {
    if (summary.totalCheckIns === 0) {
      return (
        <>
          <span>🌱</span>
          <span>
            No check-ins logged for {MONTH_NAMES[month]} {year} yet. Log your daily routines to see
            your monthly heatmap come to life!
          </span>
        </>
      );
    }
    if (summary.fullCount + summary.partialCount >= 15) {
      return (
        <>
          <span>🔥</span>
          <span>
            Exceptional consistency! You have completed {summary.fullCount + summary.partialCount}{' '}
            successful check-in days this month.
          </span>
        </>
      );
    }
    if (summary.fullCount + summary.partialCount >= 5) {
      return (
        <>
          <span>✨</span>
          <span>
            Great adherence momentum! You are building healthy chronic care habits.
          </span>
        </>
      );
    }
    return (
      <>
        <span>📈</span>
        <span>
          You have logged {summary.totalCheckIns} check-in{summary.totalCheckIns === 1 ? '' : 's'}{' '}
          this month with an average adherence of {summary.avgMonthlyAdherence}%. Every day is an
          opportunity to stay on track.
        </span>
      </>
    );
  };

  return (
    <div className="monthly-summary-card">
      <div className="summary-header">
        <h2 className="summary-title">
          <BarChart3 style={{ color: 'var(--primary-teal)', width: 18, height: 18 }} />
          <span>Monthly Summary</span>
        </h2>
      </div>

      <div className="summary-stats-grid">
        <div className="summary-stat-pill">
          <span className="summary-stat-label">Total Logs</span>
          <span className="summary-stat-value" id="summaryTotalCheckins">
            {summary.totalCheckIns}
          </span>
        </div>

        <div className="summary-stat-pill">
          <span className="summary-stat-label" style={{ color: '#10B981' }}>
            Full Days
          </span>
          <span className="summary-stat-value" id="summaryFullDays" style={{ color: '#10B981' }}>
            {summary.fullCount}
          </span>
        </div>

        <div className="summary-stat-pill">
          <span className="summary-stat-label" style={{ color: '#0D9488' }}>
            Partial Days
          </span>
          <span className="summary-stat-value" id="summaryPartialDays" style={{ color: '#0D9488' }}>
            {summary.partialCount}
          </span>
        </div>

        <div className="summary-stat-pill">
          <span className="summary-stat-label" style={{ color: '#F59E0B' }}>
            Low Days
          </span>
          <span className="summary-stat-value" id="summaryLowDays" style={{ color: '#F59E0B' }}>
            {summary.lowCount}
          </span>
        </div>

        <div className="summary-stat-pill">
          <span className="summary-stat-label" style={{ color: '#F43F5E' }}>
            Missed Days
          </span>
          <span className="summary-stat-value" id="summaryMissedDays" style={{ color: '#F43F5E' }}>
            {summary.missedCount}
          </span>
        </div>
      </div>

      <div className="summary-supportive-message" id="summarySupportiveMsg">
        {renderSupportiveMessage()}
      </div>
    </div>
  );
}
