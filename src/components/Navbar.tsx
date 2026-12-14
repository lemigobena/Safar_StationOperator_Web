import { TRANSLATIONS } from '../i18n/translations';
import type { Language } from '../types';
import { BusIcon } from './Icons';

interface NavbarProps {
  operatorName: string;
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

export function Navbar({ operatorName, lang, onLangChange, onLogout }: NavbarProps) {
  const t = TRANSLATIONS[lang];

  return (
    <header className="topbar">
      <div className="topbar-left">
        <div className="brand-mark-sm">
          <BusIcon size={17} />
        </div>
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

        <button type="button" className="user-chip" onClick={onLogout} title={t.signOut}>
          <span className="user-avatar">{getInitials(operatorName || 'AT')}</span>
          <span className="user-meta">
            <span className="user-name">{operatorName || 'Abebe Tadesse'}</span>
            <span className="user-role">{t.roleLabel}</span>
          </span>
        </button>
      </div>
    </header>
  );
}
