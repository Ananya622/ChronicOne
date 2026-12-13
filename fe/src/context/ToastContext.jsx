import React, { createContext, useCallback, useContext, useRef, useState } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const idCounter = useRef(0);

  const showToast = useCallback((message, type = 'success', variant = 'dashboard') => {
    const id = ++idCounter.current;
    setToasts((prev) => [...prev, { id, message, type, variant }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
  }, []);

  const authToasts = toasts.filter((t) => t.variant === 'auth');
  const dashToasts = toasts.filter((t) => t.variant !== 'auth');

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      {dashToasts.length > 0 && (
        <div className="toast-container" id="dashToastContainer" aria-live="polite">
          {dashToasts.map((t) => (
            <div key={t.id} className={`toast ${t.type}`}>
              <span>{t.type === 'success' ? '✨' : t.type === 'error' ? '⚠️' : 'ℹ️'}</span>
              <span>{t.message}</span>
            </div>
          ))}
        </div>
      )}

      {authToasts.length > 0 && (
        <div className="auth-toast-container" id="authToastContainer" aria-live="polite">
          {authToasts.map((t) => (
            <div key={t.id} className={`auth-toast ${t.type}`}>
              <span>{t.type === 'success' ? '✨' : '⚠️'}</span>
              <span>{t.message}</span>
            </div>
          ))}
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}
