import React from 'react';
import { Activity } from 'lucide-react';
import { BIOMARKER_DEFINITIONS, getRequiredBiomarkersForUser } from '../../constants/biomarkers';
import { getTodayDate } from '../../utils/dateUtils';

export default function BiomarkersSection({ user, healthRecords = [], onOpenAddReading }) {
  const requiredMetrics = getRequiredBiomarkersForUser(user);
  const todayDate = getTodayDate();

  return (
    <div className="dash-card">
      <div className="dash-card-header">
        <h2 className="dash-card-title">
          <Activity size={18} />
          <span>Condition Biomarkers &amp; Vitals</span>
        </h2>
        <button
          type="button"
          className="btn-add-reading"
          id="btnOpenAddReadingModal"
          onClick={() => onOpenAddReading('')}
        >
          + Add Reading
        </button>
      </div>

      <div className="health-biomarkers-grid" id="healthBiomarkersContainer">
        {requiredMetrics.map((metricKey) => {
          const def = BIOMARKER_DEFINITIONS[metricKey] || {
            name: metricKey,
            defaultUnit: '',
            icon: '🩺',
          };
          const latestRecord = healthRecords.find((r) => r.type === metricKey);

          return (
            <div key={metricKey} className="biomarker-card">
              <div>
                <div className="biomarker-header">
                  <span className="biomarker-label">
                    {def.icon} {def.name}
                  </span>
                  <span style={{ fontSize: '0.68rem', color: 'var(--text-subtle)' }}>
                    {def.defaultTarget ? `Target: ${def.defaultTarget}` : ''}
                  </span>
                </div>
                <div className="biomarker-value">
                  {latestRecord ? (
                    <>
                      {latestRecord.value}{' '}
                      <span
                        style={{
                          fontSize: '0.8rem',
                          fontWeight: 'normal',
                          color: 'var(--text-muted)',
                        }}
                      >
                        {latestRecord.unit || def.defaultUnit}
                      </span>
                    </>
                  ) : (
                    <span
                      style={{
                        fontSize: '0.85rem',
                        color: 'var(--text-muted)',
                        fontWeight: 'normal',
                      }}
                    >
                      No reading yet
                    </span>
                  )}
                </div>
                <div className="biomarker-subtext">
                  {latestRecord
                    ? `Recorded ${latestRecord.date === todayDate ? 'today' : latestRecord.date}`
                    : 'Not recorded today'}
                </div>
              </div>
              <button
                type="button"
                className="btn-add-reading btn-record-metric"
                data-metric={metricKey}
                onClick={() => onOpenAddReading(metricKey)}
              >
                {latestRecord ? 'Update' : '+ Add Reading'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
