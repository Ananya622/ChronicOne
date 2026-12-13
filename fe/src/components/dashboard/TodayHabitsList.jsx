import React from 'react';
import { CheckSquare } from 'lucide-react';
import { HABIT_CATALOG } from '../../constants/conditions';

export default function TodayHabitsList({ userHabits = [], todayCheckIn = null, onEditHabit }) {
  const habitsMap = todayCheckIn?.habits || {};

  return (
    <div className="dash-card">
      <div className="dash-card-header">
        <h2 className="dash-card-title">
          <CheckSquare size={18} />
          <span>Today&apos;s Habit Progress</span>
        </h2>
        <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }} id="habitsStatusSummary">
          Tap checkbox to log habit
        </span>
      </div>

      <div className="habits-progress-list" id="todayHabitsListContainer">
        {userHabits.length === 0 ? (
          <div className="empty-state-card">
            <div className="empty-state-icon">📋</div>
            <p>No active habits selected yet.</p>
          </div>
        ) : (
          userHabits.map((habitId) => {
            const habitMeta = HABIT_CATALOG.find((h) => h.id === habitId);
            const isLoggedToday = todayCheckIn && habitsMap[habitId] !== undefined;
            const completionVal = isLoggedToday ? Number(habitsMap[habitId]) : 0;
            const percent = Math.round(completionVal * 100);

            return (
              <div
                key={habitId}
                className="habit-progress-item"
                style={{ cursor: 'pointer' }}
                onClick={() => onEditHabit(habitId)}
              >
                <div className="habit-item-left">
                  <span className="habit-item-icon">{habitMeta ? habitMeta.icon : '📌'}</span>
                  <div className="habit-item-info">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <span className="habit-item-name">
                        {habitMeta ? habitMeta.name : habitId}
                      </span>
                      <span
                        style={{
                          fontSize: '0.76rem',
                          fontWeight: 700,
                          color: percent > 0 ? 'var(--primary-teal)' : 'var(--text-subtle)',
                        }}
                      >
                        {percent}%
                      </span>
                    </div>
                    <div className="habit-item-progress-bar-wrap">
                      <div
                        className="habit-item-progress-bar-fill"
                        style={{ width: `${percent}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-add-reading btn-edit-single-habit"
                  data-habit={habitId}
                  style={{ padding: '3px 8px', fontSize: '0.7rem', marginLeft: 8 }}
                  title={isLoggedToday ? 'Edit habit percentage' : 'Log habit percentage'}
                  onClick={(e) => {
                    e.stopPropagation();
                    onEditHabit(habitId);
                  }}
                >
                  {isLoggedToday ? 'Edit %' : 'Log %'}
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
