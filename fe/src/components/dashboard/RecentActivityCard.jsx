import React, { useMemo } from 'react';
import { Activity, CheckCircle, Clock, HeartPulse, Smile } from 'lucide-react';
import { getTodayDate } from '../../utils/dateUtils';
import { normalizeCheckIn } from '../../utils/checkInUtils';
import { BIOMARKER_DEFINITIONS } from '../../constants/biomarkers';

const MOOD_LABELS = {
  great: '😊 Great',
  good: '🙂 Good',
  neutral: '😐 Okay',
  low: '😟 Low',
  flareup: '😞 Pain',
};

export default function RecentActivityCard({
  checkIns = [],
  healthRecords = [],
  moodRecords = [],
  userHabits = [],
}) {
  const todayDate = getTodayDate();

  const recentItems = useMemo(() => {
    const items = [];

    checkIns.forEach((raw) => {
      const entry = normalizeCheckIn(raw, userHabits);
      if (!entry || !entry.date) return;
      const scorePct = Math.round((entry.dailyScore || 0) * 100);
      items.push({
        key: `chk-${entry.date}`,
        kind: 'checkin',
        date: entry.date,
        timestamp: entry.updatedAt || entry.createdAt || `${entry.date}T00:00:00`,
        badgeClass: entry.classification ? entry.classification.toLowerCase() : 'initial',
        isFullCheckin: entry.classification === 'FULL',
        primary: `Daily Check-in • ${scorePct}%`,
        secondary: `${entry.date === todayDate ? 'Today' : entry.date} • ${
          entry.classification || 'LOGGED'
        }`,
      });
    });

    healthRecords.forEach((rec) => {
      if (!rec || !rec.date) return;
      const def = BIOMARKER_DEFINITIONS[rec.type];
      const label = def ? def.name : rec.type;
      const unit = rec.unit || def?.defaultUnit || '';
      items.push({
        key: `hlth-${rec.type}-${rec.date}`,
        kind: 'health',
        date: rec.date,
        timestamp: rec.updatedAt || rec.createdAt || `${rec.date}T00:00:00`,
        badgeClass: 'initial',
        primary: `${label} • ${rec.value} ${unit}`.trim(),
        secondary: `${rec.date === todayDate ? 'Today' : rec.date} • Biomarker`,
      });
    });

    moodRecords.forEach((m) => {
      if (!m || !m.date) return;
      items.push({
        key: `mood-${m.date}`,
        kind: 'mood',
        date: m.date,
        timestamp: m.updatedAt || m.createdAt || `${m.date}T00:00:00`,
        badgeClass: 'initial',
        primary: `Wellness Mood • ${MOOD_LABELS[m.mood] || m.mood}`,
        secondary: `${m.date === todayDate ? 'Today' : m.date} • Mood Log`,
      });
    });

    return items
      .sort((a, b) => {
        if (b.date !== a.date) return b.date.localeCompare(a.date);
        return String(b.timestamp).localeCompare(String(a.timestamp));
      })
      .slice(0, 5);
  }, [checkIns, healthRecords, moodRecords, userHabits, todayDate]);

  return (
    <div className="dash-card">
      <div className="dash-card-header">
        <h2 className="dash-card-title">
          <Clock size={18} />
          <span>Recent Activity</span>
        </h2>
      </div>

      <div className="activity-feed-list" id="recentActivityFeedContainer">
        {recentItems.length === 0 ? (
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            No activity recorded yet. Check in today!
          </div>
        ) : (
          recentItems.map((item) => (
            <div key={item.key} className="recent-activity-item">
              <div className={`activity-icon-badge ${item.badgeClass}`}>
                {item.kind === 'checkin' ? (
                  item.isFullCheckin ? (
                    <CheckCircle size={15} />
                  ) : (
                    <Activity size={15} />
                  )
                ) : item.kind === 'health' ? (
                  <HeartPulse size={15} />
                ) : (
                  <Smile size={15} />
                )}
              </div>
              <div className="activity-text-info">
                <span className="activity-primary-text">{item.primary}</span>
                <span className="activity-time-text">{item.secondary}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
