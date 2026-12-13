/**
 * Check-in score, classification, and normalization helpers.
 * Mirrors backend/utils/streakEngine.js and frontend/js/checkin/checkin.js.
 * Used for live form preview & normalizing legacy records; backend remains authoritative for streaks.
 */

export const COMPLETION_LEVELS = [
  { label: '100%', value: 1.0 },
  { label: '75%', value: 0.75 },
  { label: '50%', value: 0.5 },
  { label: '25%', value: 0.25 },
  { label: '0%', value: 0.0 },
];

export function calculateDailyScore(habits) {
  if (!habits || typeof habits !== 'object') return 0;
  const values = Object.values(habits);
  if (values.length === 0) return 0;
  const sum = values.reduce((acc, curr) => acc + (Number(curr) || 0), 0);
  return Math.round((sum / values.length) * 100) / 100;
}

export function classifyDay(score) {
  if (score === 1) return 'FULL';
  if (score >= 0.5) return 'PARTIAL';
  if (score > 0) return 'LOW';
  return 'MISSED';
}

export function normalizeCheckIn(checkIn, userHabits = []) {
  if (!checkIn) return null;

  if (
    checkIn.habits &&
    typeof checkIn.habits === 'object' &&
    !Array.isArray(checkIn.habits) &&
    typeof checkIn.dailyScore === 'number'
  ) {
    return checkIn;
  }

  const habitsObj = {};
  const completedList = checkIn.completedHabits || [];
  const allHabits = userHabits.length > 0 ? userHabits : completedList;

  allHabits.forEach((hId) => {
    habitsObj[hId] = completedList.includes(hId) ? 1 : 0;
  });

  const dailyScore = calculateDailyScore(habitsObj);
  const classification = classifyDay(dailyScore);

  return {
    ...checkIn,
    habits: habitsObj,
    dailyScore,
    classification,
    status: classification,
  };
}

export function getClassificationClass(classification) {
  if (!classification) return 'no-checkin';
  const upper = String(classification).toUpperCase();
  if (upper === 'FULL') return 'full';
  if (upper === 'PARTIAL') return 'partial';
  if (upper === 'LOW') return 'low';
  if (upper === 'MISSED') return 'missed';
  return 'no-checkin';
}
