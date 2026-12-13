import React from 'react';
import ReactDOM from 'react-dom/client';
import '../../ce1/css/auth.css';
import '../../ce1/css/dashboard.css';
import '../../ce1/css/calendar.css';
import './styles/react-overrides.css';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
