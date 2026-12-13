/**
 * Biomarker definitions and validation rules.
 * Ported directly from frontend/js/health/health.js.
 */

export const BIOMARKER_DEFINITIONS = {
  bloodGlucose: { name: 'Blood Glucose', defaultUnit: 'mg/dL', icon: '🩸', defaultTarget: '70-140' },
  bloodPressure: { name: 'Blood Pressure', defaultUnit: 'mmHg', icon: '🫀', defaultTarget: '< 120/80' },
  heartRate: { name: 'Resting Heart Rate', defaultUnit: 'bpm', icon: '💓', defaultTarget: '60-100' },
  peakFlow: { name: 'Peak Flow Rate', defaultUnit: 'L/min', icon: '🫁', defaultTarget: '400-600' },
  jointPain: { name: 'Joint Pain Level', defaultUnit: '/ 10', icon: '🦴', defaultTarget: '0-3' },
  weight: { name: 'Body Weight', defaultUnit: 'kg', icon: '⚖️', defaultTarget: 'Stable' },
  sleepHours: { name: 'Sleep Duration', defaultUnit: 'hrs', icon: '🌙', defaultTarget: '7-9' },
};

export const BIOMARKER_INPUT_BOUNDS = {
  bloodGlucose: { min: 20, max: 1000, name: 'Blood Glucose', unit: 'mg/dL' },
  bloodPressure: { min: 40, max: 300, name: 'Blood Pressure', unit: 'mmHg' },
  heartRate: { min: 30, max: 250, name: 'Heart Rate', unit: 'bpm' },
  peakFlow: { min: 50, max: 900, name: 'Peak Flow', unit: 'L/min' },
  jointPain: { min: 0, max: 10, name: 'Joint Pain Level', unit: '/ 10' },
  weight: { min: 10, max: 500, name: 'Body Weight', unit: 'kg' },
  sleepHours: { min: 0, max: 24, name: 'Sleep Duration', unit: 'hrs' },
};

export function getRequiredBiomarkersForUser(user) {
  const conditions = user ? user.conditions || [] : [];
  const metricSet = new Set();

  conditions.forEach((cond) => {
    if (cond === 'diabetes') {
      metricSet.add('bloodGlucose');
      metricSet.add('weight');
    } else if (cond === 'hypertension') {
      metricSet.add('bloodPressure');
      metricSet.add('heartRate');
      metricSet.add('weight');
    } else if (cond === 'asthma') {
      metricSet.add('peakFlow');
    } else if (cond === 'arthritis') {
      metricSet.add('jointPain');
    } else if (cond === 'thyroid') {
      metricSet.add('weight');
      metricSet.add('heartRate');
    }
  });

  if (metricSet.size === 0) {
    metricSet.add('sleepHours');
    metricSet.add('weight');
  }

  return Array.from(metricSet);
}

export function parseStrictBiomarkerValue(input) {
  if (input === null || input === undefined) return null;
  if (typeof input === 'number') {
    return Number.isFinite(input) ? input : null;
  }
  if (typeof input !== 'string') return null;
  const trimmed = input.trim();
  if (trimmed === '') return null;
  const num = Number(trimmed);
  return Number.isFinite(num) ? num : null;
}
