import { useRef, useState, type FormEvent } from 'react';
import { loginOperator, loginOperatorApi } from '../api/auth.api';
import { ApiError, type StoredOperatorUser } from '../api/client';
import { MovingRoadScene, useDayNightCycle } from '../components/MovingRoadScene';
import { TRANSLATIONS } from '../i18n/translations';
import type { Language } from '../types';
import './LoginPage.css';

interface LoginPageProps {
  lang: Language;
  onLangChange: (lang: Language) => void;
  onLogin: (user: StoredOperatorUser) => void;
}

const LANGS: Language[] = ['EN', 'AM', 'AO'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^(\+251|0)[79]\d{8}$/;

export function LoginPage({ lang, onLangChange, onLogin }: LoginPageProps) {
  const t = TRANSLATIONS[lang];
  const time = useDayNightCycle();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [identifierError, setIdentifierError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const identifierRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = identifier.trim();
    const compact = trimmed.replace(/\s+/g, '');
    const nextIdError = !trimmed
      ? 'Email or phone number is required.'
      : !(EMAIL_RE.test(trimmed) || PHONE_RE.test(compact))
        ? 'Enter a valid email or Ethiopian phone number.'
        : null;
    const nextPassError = !password
      ? 'Password is required.'
      : password.length < 6
        ? 'Password must be at least 6 characters.'
        : null;

    setIdentifierError(nextIdError);
    setPasswordError(nextPassError);
    setError(null);

    if (nextIdError) {
      identifierRef.current?.focus();
      return;
    }
    if (nextPassError) {
      passwordRef.current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const user = await loginOperatorApi(trimmed, password);
      onLogin(user);
    } catch (err) {
      if (err instanceof ApiError && err.status === 0) {
        onLogin(loginOperator(trimmed));
      } else {
        setError(err instanceof Error ? err.message : 'Sign-in failed');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="sf-login-shell" data-time={time}>
      <div className="sf-login-arc" aria-hidden="true" />

      <header className="sf-login-topbar">
        <div className="sf-login-brand-row">
          <img
            src="/safar-logo-horizontal-light.svg"
            alt="Safar"
            className="sf-login-logo-img sf-login-logo-light-pill"
          />
        </div>
        <div className="sf-hero-copy">
          <h2 className="sf-hero-headline">
            Safe boarding and faster checks
            <br />
            for{' '}
            <span className="sf-hero-headline-accent">every smooth journey.</span>
          </h2>
          <p className="sf-hero-sub">
            Verify passenger tickets, confirm vehicle readiness, clear departures at the
            gate, and coordinate active corridors effortlessly throughout your shift.
          </p>
        </div>
      </header>

      <div className="sf-login-lang">
        <div className="lang-pill-group" role="group" aria-label="Language switcher">
          {LANGS.map((code) => (
            <button
              key={code}
              type="button"
              className={`lang-pill-btn${lang === code ? ' active' : ''}`}
              onClick={() => onLangChange(code)}
              aria-pressed={lang === code}
            >
              {code}
            </button>
          ))}
        </div>
      </div>

      <MovingRoadScene />

      <div className="sf-login-grid">
        <main className="sf-login-card-wrap">
          <form className="sf-login-card" onSubmit={handleSubmit} noValidate>
            <div className="sf-login-card-logo">
              <img
                src="/safar-logo-horizontal-light.svg"
                alt="Safar"
                className="sf-login-card-logo-img sf-login-logo-light-pill"
              />
            </div>

            <h1 className="sf-login-card-title">{lang === 'EN' ? 'Welcome Back' : t.login.heading}</h1>
            <p className="sf-login-card-subtitle">
              {lang === 'EN' ? 'Sign in to Safar Operator' : t.login.subtitle}
            </p>

            {error && (
              <div className="sf-login-alert" role="alert">
                {error}
              </div>
            )}

            <div className="sf-login-field">
              <label htmlFor="op-identifier" className="sf-login-label-sr">
                {t.login.emailLabel}
              </label>
              <div className="sf-login-input-wrap">
                <span className="sf-login-input-icon" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="4" width="20" height="16" rx="3" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                </span>
                <input
                  ref={identifierRef}
                  id="op-identifier"
                  className="sf-login-input"
                  type="text"
                  autoComplete="username"
                  value={identifier}
                  aria-invalid={Boolean(identifierError)}
                  aria-describedby={identifierError ? 'op-id-error' : undefined}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    if (identifierError) setIdentifierError(null);
                    if (error) setError(null);
                  }}
                  placeholder="+2519... or operator email"
                />
              </div>
              {identifierError && (
                <p id="op-id-error" className="sf-login-field-error" role="alert">
                  {identifierError}
                </p>
              )}
            </div>

            <div className="sf-login-field">
              <label htmlFor="op-pass" className="sf-login-label-sr">
                {t.login.passwordLabel}
              </label>
              <div className="sf-login-input-wrap">
                <span className="sf-login-input-icon" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="3" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </span>
                <input
                  ref={passwordRef}
                  id="op-pass"
                  className="sf-login-input has-toggle"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  aria-invalid={Boolean(passwordError)}
                  aria-describedby={passwordError ? 'op-pass-error' : undefined}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (passwordError) setPasswordError(null);
                    if (error) setError(null);
                  }}
                  placeholder={lang === 'EN' ? 'Password' : t.login.passwordLabel}
                />
                <button
                  type="button"
                  className="sf-login-eye"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
                    <circle cx="12" cy="12" r="3" />
                    {showPassword && <path d="m4 4 16 16" />}
                  </svg>
                </button>
              </div>
              {passwordError && (
                <p id="op-pass-error" className="sf-login-field-error" role="alert">
                  {passwordError}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="sf-login-submit"
              disabled={submitting}
              style={{ marginTop: 22 }}
            >
              {!submitting && (
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12h14" />
                  <path d="m13 6 6 6-6 6" />
                </svg>
              )}
              <span>{submitting ? 'Signing in…' : t.login.signIn}</span>
            </button>
          </form>
        </main>
      </div>
    </div>
  );
}
