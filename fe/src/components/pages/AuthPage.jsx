import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import confetti from 'canvas-confetti';
import {
  ArrowRight,
  Eye,
  EyeOff,
  LogIn,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  HABIT_CATALOG,
  ONBOARDING_CONDITION_OPTIONS,
  getRecommendedHabitsForConditions,
} from '../../constants/conditions';

function evaluatePassword(pwd) {
  const rules = {
    length: { met: pwd.length >= 8, label: '8+ chars' },
    uppercase: { met: /[A-Z]/.test(pwd), label: 'Uppercase (A-Z)' },
    lowercase: { met: /[a-z]/.test(pwd), label: 'Lowercase (a-z)' },
    number: { met: /[0-9]/.test(pwd), label: 'Number (0-9)' },
    special: { met: /[!@#$%^&*(),.?":{}|<>]/.test(pwd), label: 'Symbol (!@#$)' },
  };

  const satisfiedCount = Object.values(rules).filter((r) => r.met).length;
  let strength = 'Too Short';
  let strengthClass = '';
  let segmentsLit = 0;

  if (pwd.length === 0) {
    strength = 'Enter password';
  } else if (satisfiedCount <= 2 || pwd.length < 8) {
    strength = 'Weak';
    strengthClass = 'weak';
    segmentsLit = 1;
  } else if (satisfiedCount === 3 || satisfiedCount === 4) {
    strength = 'Medium';
    strengthClass = 'medium';
    segmentsLit = 2;
  } else if (satisfiedCount === 5) {
    if (pwd.length >= 12) {
      strength = 'Very Strong';
      strengthClass = 'very-strong';
      segmentsLit = 4;
    } else {
      strength = 'Strong';
      strengthClass = 'strong';
      segmentsLit = 3;
    }
  }

  return {
    isValid: satisfiedCount === 5 && rules.length.met,
    strength,
    strengthClass,
    segmentsLit,
    unmet: Object.values(rules).filter((r) => !r.met),
  };
}

const STRENGTH_COLOR_MAP = {
  weak: 'var(--strength-weak)',
  medium: 'var(--strength-medium)',
  strong: 'var(--strength-strong)',
  'very-strong': 'var(--strength-very-strong)',
};

export default function AuthPage() {
  const { isAuthenticated, authLoading, activeTheme, toggleTheme, login, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  // Apply body.auth-page class while AuthPage is mounted
  useEffect(() => {
    document.body.classList.add('auth-page');
    return () => {
      document.body.classList.remove('auth-page');
    };
  }, []);

  // Redirect authenticated users straight to dashboard
  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [authLoading, isAuthenticated, navigate]);

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [step, setStep] = useState(1); // 1 | 2 | 3

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPwd, setShowLoginPwd] = useState(false);
  const [loginEmailError, setLoginEmailError] = useState('');
  const [loginPasswordError, setLoginPasswordError] = useState('');
  const [loginSubmitting, setLoginSubmitting] = useState(false);

  // Registration Step 1 state
  const [regFullName, setRegFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [showRegPwd, setShowRegPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [emailValid, setEmailValid] = useState(false);

  // Registration Step 2 & 3 state
  const [selectedConditions, setSelectedConditions] = useState([]);
  const [customCondition, setCustomCondition] = useState('');
  const [selectedHabits, setSelectedHabits] = useState([]);
  const [registerSubmitting, setRegisterSubmitting] = useState(false);

  const pwdEval = useMemo(() => evaluatePassword(regPassword), [regPassword]);

  const confirmMatchState = useMemo(() => {
    if (!regConfirmPassword) return 'empty';
    return regPassword === regConfirmPassword ? 'valid' : 'invalid';
  }, [regPassword, regConfirmPassword]);

  const validateEmailValue = (raw) => {
    const email = raw.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      setEmailError('Email required.');
      setEmailValid(false);
      return false;
    }
    if (!emailRegex.test(email)) {
      setEmailError('Invalid format (e.g. name@domain.com).');
      setEmailValid(false);
      return false;
    }
    setEmailError('');
    setEmailValid(true);
    return true;
  };

  const goToStep = (nextStep) => {
    setStep(nextStep);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStep1Submit = (e) => {
    e.preventDefault();
    const trimmedName = regFullName.trim();
    let isNameOk = true;
    if (trimmedName.length < 2) {
      setNameError('Full name must be at least 2 characters.');
      isNameOk = false;
    } else if (trimmedName.length > 100) {
      setNameError('Name cannot exceed 100 characters.');
      isNameOk = false;
    } else {
      setNameError('');
    }

    const isEmailOk = validateEmailValue(regEmail);
    const isMatchOk = regPassword === regConfirmPassword && regConfirmPassword.length > 0;

    if (isNameOk && isEmailOk && pwdEval.isValid && isMatchOk) {
      goToStep(2);
    } else {
      showToast('Please fulfill all highlighted requirements to proceed.', 'error', 'auth');
    }
  };

  const handleToggleCondition = (condId) => {
    if (condId === 'prefer_not_to_say') {
      setSelectedConditions(['prefer_not_to_say']);
      return;
    }

    setSelectedConditions((prev) => {
      const withoutPrefer = prev.filter((c) => c !== 'prefer_not_to_say');
      if (withoutPrefer.includes(condId)) {
        return withoutPrefer.filter((c) => c !== condId);
      }
      return [...withoutPrefer, condId];
    });
  };

  const resolvedConditions = useMemo(() => {
    return selectedConditions.map((c) => {
      if (c === 'other') {
        const trimmed = customCondition.trim();
        return trimmed ? `custom:${trimmed}` : 'other';
      }
      return c;
    });
  }, [selectedConditions, customCondition]);

  const recommendedHabitIds = useMemo(
    () => getRecommendedHabitsForConditions(resolvedConditions),
    [resolvedConditions]
  );

  const handleToStep3 = () => {
    setSelectedHabits([...recommendedHabitIds]);
    goToStep(3);
  };

  const handleToggleHabit = (habitId) => {
    setSelectedHabits((prev) =>
      prev.includes(habitId) ? prev.filter((id) => id !== habitId) : [...prev, habitId]
    );
  };

  const handleCompleteRegistration = async () => {
    if (selectedHabits.length === 0) {
      showToast('Please select at least one habit to track.', 'error', 'auth');
      return;
    }

    setRegisterSubmitting(true);
    try {
      const res = await register({
        name: regFullName.trim(),
        email: regEmail.trim().toLowerCase(),
        password: regPassword,
        conditions: resolvedConditions,
        habits: selectedHabits,
        theme: activeTheme,
      });

      try {
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#0D9488', '#6366F1', '#10B981', '#F59E0B'],
        });
      } catch (err) {
        // Ignore confetti errors
      }

      showToast(`Welcome, ${res.user.name.split(' ')[0]}! Profile saved.`, 'success', 'auth');
      navigate('/dashboard');
    } catch (err) {
      setRegisterSubmitting(false);
      const errMsg = err.message || 'Registration failed. Please try again.';
      showToast(errMsg, 'error', 'auth');

      if (err.status === 409) {
        goToStep(1);
        setEmailError('Email already registered. Please log in.');
        setEmailValid(false);
      }
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    const email = loginEmail.trim().toLowerCase();
    const password = loginPassword;

    setLoginEmailError('');
    setLoginPasswordError('');

    if (!email) {
      setLoginEmailError('Email is required.');
      return;
    }
    if (!password) {
      setLoginPasswordError('Password is required.');
      return;
    }

    setLoginSubmitting(true);
    try {
      const res = await login(email, password);
      showToast(`Welcome back, ${res.user.name.split(' ')[0]}!`, 'success', 'auth');
      navigate('/dashboard');
    } catch (err) {
      setLoginSubmitting(false);
      if (err.status === 401) {
        setLoginPasswordError('Invalid email or password.');
      } else {
        showToast(err.message || 'Login failed. Please verify credentials.', 'error', 'auth');
      }
    }
  };

  const isWideStep = mode === 'register' && (step === 2 || step === 3);

  if (authLoading) {
    return (
      <>
        <div className="ambient-glow-mesh"></div>
        <main className="auth-wrapper">
          <section className="auth-card" style={{ textAlign: 'center', padding: '28px 24px' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Checking ChronicOne session...
            </p>
          </section>
        </main>
      </>
    );
  }

  return (
    <>
      <div className="ambient-glow-mesh"></div>

      <main className={`auth-wrapper ${isWideStep ? 'step-wide' : ''}`}>
        <header className="auth-brand-header">
          <div className="brand-left-group">
            <ShieldCheck className="brand-icon-shield" />
            <h1 className="brand-name">ChronicOne</h1>
            <span className="brand-tag">Resilience OS</span>
          </div>
          <button
            id="themeToggle"
            className="theme-toggle-btn"
            type="button"
            title="Toggle Light / Dark Mode"
            aria-label="Toggle Theme"
            onClick={toggleTheme}
          >
            {activeTheme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
          </button>
        </header>

        <section className="auth-card">
          <nav className="auth-mode-tabs" aria-label="Authentication Mode">
            <button
              id="tabRegister"
              className={`auth-tab-btn ${mode === 'register' ? 'active' : ''}`}
              type="button"
              onClick={() => setMode('register')}
            >
              Create Account
            </button>
            <button
              id="tabLogin"
              className={`auth-tab-btn ${mode === 'login' ? 'active' : ''}`}
              type="button"
              onClick={() => setMode('login')}
            >
              Sign In
            </button>
          </nav>

          {/* REGISTER FLOW (3-Step Onboarding) */}
          {mode === 'register' && (
            <div id="registerFlowContainer">
              <div className="step-progress-wrapper">
                <div className="step-progress-text">
                  <span className="step-count-label" id="stepCountLabel">
                    Step {step} of 3
                  </span>
                  <span className="step-name-label" id="stepNameLabel">
                    {step === 1
                      ? 'Account Information'
                      : step === 2
                      ? 'Health Focus'
                      : 'Habit Selection'}
                  </span>
                </div>
                <div
                  className="step-progress-bar"
                  role="progressbar"
                  aria-valuenow={step}
                  aria-valuemin={1}
                  aria-valuemax={3}
                >
                  <div className={`progress-segment ${step >= 1 ? 'completed active' : ''}`}></div>
                  <div className={`progress-segment ${step >= 2 ? 'completed active' : ''}`}></div>
                  <div className={`progress-segment ${step >= 3 ? 'completed active' : ''}`}></div>
                </div>
              </div>

              {/* STEP 1 */}
              {step === 1 && (
                <form id="step1Form" className="step-view active" onSubmit={handleStep1Submit} noValidate>
                  <h2 className="step-heading">Create your health account</h2>
                  <p className="step-subtext">
                    Enter your details to begin your personalized habit journey.
                  </p>

                  <div className="form-group">
                    <label htmlFor="regFullName" className="form-label">
                      Full Name
                    </label>
                    <div className="input-wrapper">
                      <input
                        type="text"
                        id="regFullName"
                        className={`form-input ${nameError ? 'has-error' : ''}`}
                        placeholder="e.g. Alex Morgan"
                        value={regFullName}
                        onChange={(e) => {
                          setRegFullName(e.target.value);
                          if (nameError) setNameError('');
                        }}
                        required
                        autoComplete="name"
                      />
                    </div>
                    <span className={`field-error-msg ${nameError ? 'visible' : ''}`} id="nameError">
                      {nameError || 'Full name required.'}
                    </span>
                  </div>

                  <div className="form-group">
                    <label htmlFor="regEmail" className="form-label">
                      Email Address
                    </label>
                    <div className="input-wrapper">
                      <input
                        type="email"
                        id="regEmail"
                        className={`form-input ${
                          emailError ? 'has-error' : emailValid ? 'is-valid' : ''
                        }`}
                        placeholder="alex@example.com"
                        value={regEmail}
                        onChange={(e) => {
                          setRegEmail(e.target.value);
                          if (emailError) setEmailError('');
                        }}
                        onBlur={() => validateEmailValue(regEmail)}
                        required
                        autoComplete="email"
                      />
                    </div>
                    <span className={`field-error-msg ${emailError ? 'visible' : ''}`} id="emailError">
                      {emailError || 'Invalid email format.'}
                    </span>
                  </div>

                  <div className="form-group">
                    <label htmlFor="regPassword" className="form-label">
                      Password
                    </label>
                    <div className="input-wrapper">
                      <input
                        type={showRegPwd ? 'text' : 'password'}
                        id="regPassword"
                        className="form-input"
                        placeholder="Create strong password"
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        required
                        autoComplete="new-password"
                      />
                      <button
                        type="button"
                        className="password-toggle-btn"
                        id="toggleRegPassword"
                        title="Show/Hide Password"
                        aria-label="Toggle password visibility"
                        onClick={() => setShowRegPwd((p) => !p)}
                      >
                        {showRegPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="regConfirmPassword" className="form-label">
                      Confirm Password
                    </label>
                    <div className="input-wrapper">
                      <input
                        type={showConfirmPwd ? 'text' : 'password'}
                        id="regConfirmPassword"
                        className={`form-input ${
                          confirmMatchState === 'invalid'
                            ? 'has-error'
                            : confirmMatchState === 'valid'
                            ? 'is-valid'
                            : ''
                        }`}
                        placeholder="Re-enter password"
                        value={regConfirmPassword}
                        onChange={(e) => setRegConfirmPassword(e.target.value)}
                        required
                        autoComplete="new-password"
                      />
                      <button
                        type="button"
                        className="password-toggle-btn"
                        id="toggleConfirmPassword"
                        title="Show/Hide Password"
                        aria-label="Toggle confirm password visibility"
                        onClick={() => setShowConfirmPwd((p) => !p)}
                      >
                        {showConfirmPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                    <span
                      className={`field-error-msg ${confirmMatchState === 'invalid' ? 'visible' : ''}`}
                      id="confirmPasswordError"
                    >
                      Passwords do not match.
                    </span>
                  </div>

                  {/* Dynamic Password Strength UI */}
                  <div className="password-meter-container" id="passwordMeterContainer">
                    <div className="password-meter-header">
                      <span className="strength-label-text">Security Strength:</span>
                      <span
                        className={`strength-badge ${pwdEval.strengthClass}`}
                        id="strengthBadge"
                      >
                        {pwdEval.strength}
                      </span>
                    </div>
                    <div className="password-meter-bar">
                      {[0, 1, 2, 3].map((idx) => (
                        <div
                          key={idx}
                          className="meter-segment"
                          style={{
                            backgroundColor:
                              idx < pwdEval.segmentsLit
                                ? STRENGTH_COLOR_MAP[pwdEval.strengthClass] || 'var(--primary-teal)'
                                : activeTheme === 'light'
                                ? 'rgba(0, 0, 0, 0.08)'
                                : 'rgba(255, 255, 255, 0.08)',
                          }}
                        ></div>
                      ))}
                    </div>

                    <div className="unmet-rules-container" id="unmetRulesContainer">
                      {regPassword.length > 0 &&
                        (pwdEval.unmet.length === 0 ? (
                          <span className="unmet-tag all-valid">✓ Strong password ready</span>
                        ) : (
                          pwdEval.unmet.map((r) => (
                            <span key={r.label} className="unmet-tag">
                              Need {r.label}
                            </span>
                          ))
                        ))}
                    </div>
                  </div>

                  <div className="step-actions-row">
                    <button type="submit" className="btn-primary" id="btnToStep2">
                      <span>Continue to Health Focus</span>
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </form>
              )}

              {/* STEP 2 */}
              {step === 2 && (
                <div id="step2View" className="step-view active">
                  <h2 className="step-heading">Let&apos;s personalize your experience</h2>
                  <p className="step-subtext">
                    What condition(s) are you managing? (Select all that apply)
                  </p>

                  <div className="conditions-selection-grid" id="conditionsGrid">
                    {ONBOARDING_CONDITION_OPTIONS.map((cond) => {
                      const isSelected = selectedConditions.includes(cond.id);
                      return (
                        <div
                          key={cond.id}
                          className={`condition-card ${isSelected ? 'selected' : ''}`}
                          data-condition={cond.id}
                          tabIndex={0}
                          role="checkbox"
                          aria-checked={isSelected}
                          style={cond.fullWidth ? { gridColumn: '1 / -1' } : undefined}
                          onClick={() => handleToggleCondition(cond.id)}
                          onKeyDown={(e) => {
                            if (e.key === ' ' || e.key === 'Enter') {
                              e.preventDefault();
                              handleToggleCondition(cond.id);
                            }
                          }}
                        >
                          <div className="condition-card-content">
                            <strong>{cond.title}</strong>
                            <p>{cond.subtitle}</p>
                          </div>
                          <div className="card-checkbox">✓</div>
                        </div>
                      );
                    })}
                  </div>

                  <div
                    className={`form-group custom-condition-wrapper ${
                      selectedConditions.includes('other') ? 'visible' : ''
                    }`}
                    id="customConditionWrapper"
                  >
                    <input
                      type="text"
                      id="customConditionInput"
                      className="form-input"
                      placeholder="Type custom condition name (e.g. Migraine, Long COVID)"
                      value={customCondition}
                      onChange={(e) => setCustomCondition(e.target.value)}
                    />
                  </div>

                  <div className="step-actions-row">
                    <button
                      type="button"
                      className="btn-secondary"
                      id="btnBackToStep1"
                      onClick={() => goToStep(1)}
                    >
                      ← Back
                    </button>
                    <button
                      type="button"
                      className="btn-primary"
                      id="btnToStep3"
                      onClick={handleToStep3}
                    >
                      <span>Continue to Habits</span>
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3 */}
              {step === 3 && (
                <div id="step3View" className="step-view active">
                  <h2 className="step-heading">What would you like to track?</h2>
                  <p className="step-subtext">
                    Sensible habits are recommended for you. Tap any habit to toggle.
                  </p>

                  <div className="habits-selection-grid" id="habitsGrid">
                    {HABIT_CATALOG.map((habit) => {
                      const isRecommended = recommendedHabitIds.includes(habit.id);
                      const isSelected = selectedHabits.includes(habit.id);

                      return (
                        <div
                          key={habit.id}
                          className={`habit-card ${isSelected ? 'selected' : ''}`}
                          data-habit-id={habit.id}
                          tabIndex={0}
                          role="checkbox"
                          aria-checked={isSelected}
                          onClick={() => handleToggleHabit(habit.id)}
                          onKeyDown={(e) => {
                            if (e.key === ' ' || e.key === 'Enter') {
                              e.preventDefault();
                              handleToggleHabit(habit.id);
                            }
                          }}
                        >
                          <div className="habit-card-left" style={{ pointerEvents: 'none' }}>
                            <span className="habit-card-icon">{habit.icon}</span>
                            <div className="habit-card-info">
                              <strong>{habit.name}</strong>
                              <p>{habit.description}</p>
                              {isRecommended && (
                                <span className="recommended-pill">✨ Recommended</span>
                              )}
                            </div>
                          </div>
                          <div className="card-checkbox" style={{ pointerEvents: 'none' }}>
                            ✓
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="step-actions-row">
                    <button
                      type="button"
                      className="btn-secondary"
                      id="btnBackToStep2"
                      onClick={() => goToStep(2)}
                    >
                      ← Back
                    </button>
                    <button
                      type="button"
                      className="btn-primary"
                      id="btnCompleteRegistration"
                      onClick={handleCompleteRegistration}
                      disabled={registerSubmitting}
                    >
                      <span>
                        {registerSubmitting ? 'Creating Account...' : 'Complete & Launch Hub'}
                      </span>
                      {!registerSubmitting && <Sparkles size={15} />}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* LOGIN FLOW */}
          {mode === 'login' && (
            <form id="loginForm" className="step-view active" onSubmit={handleLoginSubmit} noValidate>
              <div className="signin-welcome-banner">
                <div className="signin-avatar-icon">
                  <UserCheck size={22} />
                </div>
                <h2 className="step-heading" style={{ textAlign: 'center' }}>
                  Welcome Back
                </h2>
                <p className="step-subtext" style={{ textAlign: 'center' }}>
                  Sign in to continue your habit streaks and recovery logs.
                </p>
              </div>

              <div className="form-group">
                <label htmlFor="loginEmail" className="form-label">
                  Email Address
                </label>
                <div className="input-wrapper">
                  <input
                    type="email"
                    id="loginEmail"
                    className={`form-input ${loginEmailError ? 'has-error' : ''}`}
                    placeholder="alex@example.com"
                    value={loginEmail}
                    onChange={(e) => {
                      setLoginEmail(e.target.value);
                      if (loginEmailError) setLoginEmailError('');
                    }}
                    required
                    autoComplete="email"
                  />
                </div>
                <span
                  className={`field-error-msg ${loginEmailError ? 'visible' : ''}`}
                  id="loginEmailError"
                >
                  {loginEmailError || 'Please enter your registered email.'}
                </span>
              </div>

              <div className="form-group">
                <label htmlFor="loginPassword" className="form-label">
                  Password
                </label>
                <div className="input-wrapper">
                  <input
                    type={showLoginPwd ? 'text' : 'password'}
                    id="loginPassword"
                    className={`form-input ${loginPasswordError ? 'has-error' : ''}`}
                    placeholder="Enter your password"
                    value={loginPassword}
                    onChange={(e) => {
                      setLoginPassword(e.target.value);
                      if (loginPasswordError) setLoginPasswordError('');
                    }}
                    required
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    id="toggleLoginPassword"
                    title="Show/Hide Password"
                    aria-label="Toggle password visibility"
                    onClick={() => setShowLoginPwd((p) => !p)}
                  >
                    {showLoginPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                <span
                  className={`field-error-msg ${loginPasswordError ? 'visible' : ''}`}
                  id="loginPasswordError"
                >
                  {loginPasswordError || 'Incorrect password.'}
                </span>
              </div>

              <div className="step-actions-row" style={{ marginTop: 14 }}>
                <button
                  type="submit"
                  className="btn-primary"
                  id="btnLoginSubmit"
                  style={{ width: '100%', justifyContent: 'center' }}
                  disabled={loginSubmitting}
                >
                  <span>{loginSubmitting ? 'Logging in...' : 'Sign In to Dashboard'}</span>
                  {!loginSubmitting && <LogIn size={15} />}
                </button>
              </div>

              <div className="signin-helper-pill">
                Don&apos;t have an account yet?{' '}
                <a id="linkSwitchToRegister" onClick={() => setMode('register')}>
                  Create one now
                </a>
              </div>
            </form>
          )}
        </section>
      </main>
    </>
  );
}
