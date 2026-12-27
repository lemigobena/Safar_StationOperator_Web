import { useState, type FormEvent } from 'react';
import { loginOperator, loginOperatorApi } from '../api/auth.api';
import { ApiError, type StoredOperatorUser } from '../api/client';
import { BusIcon } from '../components/Icons';
import { TRANSLATIONS } from '../i18n/translations';
import type { Language } from '../types';

interface LoginPageProps {
  lang: Language;
  onLangChange: (lang: Language) => void;
  onLogin: (user: StoredOperatorUser) => void;
}

const LANGS: Language[] = ['EN', 'AM', 'AO'];

export function LoginPage({ lang, onLangChange, onLogin }: LoginPageProps) {
  const t = TRANSLATIONS[lang];
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const user = await loginOperatorApi(identifier.trim(), password);
      onLogin(user);
    } catch (err) {
      if (err instanceof ApiError && err.status === 0) {
        onLogin(loginOperator(identifier.trim()));
      } else {
        setError(err instanceof Error ? err.message : 'Sign-in failed');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <header className="login-topbar">
        <div className="login-brand">
          <div className="brand-mark-sm">
            <BusIcon size={17} />
          </div>
          <span>
            <strong>SAFAR</strong> Station Operator Portal
          </span>
        </div>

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
      </header>

      <main className="login-main">
        <div className="login-shell-card">
          <section className="login-hero">
            <div className="login-hero-orbit one" aria-hidden="true" />
            <div className="login-hero-orbit two" aria-hidden="true" />
            <div>
              <h2>{t.login.heroTitle}</h2>
              <p>{t.login.heroSubtitle}</p>
            </div>
            <div className="login-hero-meta">
              <div className="login-meta-row">
                <span>{t.login.activeCorridors}</span>
                <span className="mono">ADD → HWA / BJR / ADA</span>
              </div>
              <div className="login-meta-row">
                <span>{t.login.stationCode}</span>
                <span className="mono">MERCATO-01</span>
              </div>
            </div>
          </section>

          <form className="login-form-panel" onSubmit={handleSubmit}>
            <div className="login-form-meta">
              <span>{t.login.accessLabel}</span>
              <span className="shift-mono mono">SHIFT 06:00–18:00</span>
            </div>
            <h1>{t.login.heading}</h1>
            <p className="login-form-subtitle">{t.login.subtitle}</p>

            {error && (
              <div className="alert-blocked" role="alert" style={{ padding: '9px 12px' }}>
                <span>{error}</span>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="op-identifier">{t.login.emailLabel}</label>
              <input
                id="op-identifier"
                type="text"
                autoComplete="username"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="+2519... or operator email"
              />
            </div>

            <div className="form-group">
              <label htmlFor="op-pass">{t.login.passwordLabel}</label>
              <div className="password-field">
                <input
                  id="op-pass"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  style={{ paddingRight: 58 }}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
              style={{ width: '100%', padding: '11px 16px', marginTop: 6 }}
            >
              {submitting ? 'Signing in…' : `→ ${t.login.signIn}`}
            </button>

            <div className="login-form-footer">
              <span>{t.login.staffOnly}</span>
              <span className="mono">{t.login.version}</span>
            </div>
          </form>
        </div>
      </main>

      <footer className="login-footer">
        <span>{t.login.footerLeft}</span>
        <span>{t.login.footerRight}</span>
      </footer>
    </div>
  );
}
