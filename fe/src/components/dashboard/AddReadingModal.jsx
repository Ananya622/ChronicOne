import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  BIOMARKER_DEFINITIONS,
  BIOMARKER_INPUT_BOUNDS,
  getRequiredBiomarkersForUser,
  parseStrictBiomarkerValue,
} from '../../constants/biomarkers';
import { getTodayDate } from '../../utils/dateUtils';
import { useToast } from '../../context/ToastContext';

export default function AddReadingModal({
  isOpen,
  preselectedType = '',
  user,
  healthRecords = [],
  onSaveReading,
  onClose,
}) {
  const { showToast } = useToast();
  const metrics = getRequiredBiomarkersForUser(user);
  const [selectedType, setSelectedType] = useState('');
  const [value, setValue] = useState('');
  const [unit, setUnit] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const syncForType = (metricType) => {
    const def = BIOMARKER_DEFINITIONS[metricType];
    setUnit(def ? def.defaultUnit : '');
    const todayDate = getTodayDate();
    const existing = healthRecords.find((r) => r.type === metricType && r.date === todayDate);
    setValue(existing ? String(existing.value) : '');
  };

  useEffect(() => {
    if (!isOpen) return;
    const initialType =
      preselectedType && metrics.includes(preselectedType) ? preselectedType : metrics[0] || '';
    setSelectedType(initialType);
    syncForType(initialType);
  }, [isOpen, preselectedType]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleTypeChange = (e) => {
    const nextType = e.target.value;
    setSelectedType(nextType);
    syncForType(nextType);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (value === undefined || value === null || value.trim() === '') {
      showToast('Please enter a measurement value.', 'error');
      return;
    }

    const parsed = parseStrictBiomarkerValue(value);
    if (parsed === null) {
      showToast('Please enter a valid numeric value.', 'error');
      return;
    }

    const bounds = BIOMARKER_INPUT_BOUNDS[selectedType];
    if (bounds && (parsed < bounds.min || parsed > bounds.max)) {
      showToast(
        `${bounds.name} must be between ${bounds.min} and ${bounds.max} ${bounds.unit}.`,
        'error'
      );
      return;
    }

    setSubmitting(true);
    try {
      const todayDate = getTodayDate();
      const res = await onSaveReading({
        type: selectedType,
        value: parsed,
        unit,
        date: todayDate,
      });
      const isUpdate = res ? res.isUpdate : false;
      showToast(
        `${BIOMARKER_DEFINITIONS[selectedType]?.name || selectedType} reading ${
          isUpdate ? 'updated' : 'recorded'
        }!`,
        'success'
      );
      onClose();
    } catch (err) {
      showToast(err.message || 'Failed to save health reading to server.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="modal-overlay active"
      id="modalAddReading"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card">
        <div className="modal-header">
          <h3 className="modal-title">Record Health Metric</h3>
          <button
            type="button"
            className="modal-close-btn"
            id="btnCloseReadingModal"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>

        <form id="formAddReadingModal" onSubmit={handleSubmit} noValidate>
          <div className="modal-form-group">
            <label className="modal-label" htmlFor="modalBiomarkerType">
              Metric Type
            </label>
            <select
              id="modalBiomarkerType"
              className="modal-select"
              value={selectedType}
              onChange={handleTypeChange}
            >
              {metrics.map((mKey) => {
                const def = BIOMARKER_DEFINITIONS[mKey] || { name: mKey, defaultUnit: '' };
                return (
                  <option key={mKey} value={mKey}>
                    {def.name} ({def.defaultUnit})
                  </option>
                );
              })}
            </select>
          </div>

          <div className="modal-form-group">
            <label className="modal-label" htmlFor="modalBiomarkerValue">
              Measurement Value
            </label>
            <input
              type="number"
              step="any"
              id="modalBiomarkerValue"
              className="modal-input"
              placeholder="e.g. 108"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              required
            />
          </div>

          <div className="modal-form-group">
            <label className="modal-label" htmlFor="modalBiomarkerUnit">
              Unit
            </label>
            <input
              type="text"
              id="modalBiomarkerUnit"
              className="modal-input"
              value={unit}
              readOnly
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
            <button
              type="button"
              className="btn-sidebar-icon"
              id="btnCancelReading"
              style={{ flex: 'none', padding: '8px 16px' }}
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="welcome-cta-btn"
              style={{ padding: '9px 20px' }}
              disabled={submitting}
            >
              <span>{submitting ? 'Saving...' : 'Save Reading'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
