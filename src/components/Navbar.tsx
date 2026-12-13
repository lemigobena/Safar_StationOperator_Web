import type { Language } from '../types';

interface NavbarProps {
  station: string;
  operatorName: string;
  lang: Language;
  onLangChange: (lang: Language) => void;
  onLogout: () => void;
}

export function Navbar({ station, operatorName, lang, onLangChange, onLogout }: NavbarProps) {
  return (
    <header className="topbar">
      <div className="topbar-scope">
        <span>{station}</span>
        <span className="role-pill">Station Operator</span>
      </div>
      <div className="topbar-actions">
        <select
          aria-label="Language"
          className="lang-select"
          value={lang}
          onChange={(e) => onLangChange(e.target.value as Language)}
        >
          <option value="EN">EN</option>
          <option value="AM">አማርኛ (AM)</option>
          <option value="AO">Afaan Oromo (AO)</option>
        </select>
        <span>{operatorName}</span>
        <button type="button" className="btn-ghost-light" onClick={onLogout}>
          Sign out
        </button>
      </div>
    </header>
  );
}
