import { useEffect, useRef, useState } from 'react';
import { TRANSLATIONS } from '../i18n/translations';
import type { Language } from '../types';

interface NavbarProps {
  operatorName: string;
  operatorEmail: string;
  stationName: string;
  lang: Language;
  onLangChange: (lang: Language) => void;
  onLogout: () => void;
}

const LANGS: Language[] = ['EN', 'AM', 'AO'];

function getInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export function Navbar({
  operatorName,
  operatorEmail,
  stationName,
  lang,
  onLangChange,
  onLogout,
}: NavbarProps) {
  const t = TRANSLATIONS[lang];
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  return (
    <header className="topbar">
      <div className="topbar-left">
        <img
          src="/safar-logo-horizontal-light.svg"
          alt="Safar"
          style={{ height: 28, width: 'auto', display: 'block', flexShrink: 0 }}
        />
        <span className="topbar-title">{t.portalTitle}</span>
      </div>

      <div className="topbar-right">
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

        <div className="user-menu-wrap" ref={menuRef}>
          <button
            type="button"
            className="user-chip"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
          >
            <span className="user-avatar">{getInitials(operatorName || 'SO')}</span>
            <span className="user-meta">
              <span className="user-name">{operatorName || 'Operator'}</span>
              <span className="user-role">{t.roleLabel}</span>
            </span>
          </button>

          {menuOpen && (
            <div className="user-dropdown" role="menu">
              <div className="user-dropdown-head">
                <strong style={{ fontSize: '0.86rem' }}>{operatorName}</strong>
                <span style={{ fontSize: '0.76rem', color: '#526071' }}>{stationName}</span>
                {operatorEmail && <span className="user-dropdown-email">{operatorEmail}</span>}
              </div>
              <button
                type="button"
                role="menuitem"
                className="btn btn-outline btn-sm"
                style={{ width: '100%', justifyContent: 'center' }}
                onClick={() => {
                  setMenuOpen(false);
                  onLogout();
                }}
              >
                {t.signOut}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
