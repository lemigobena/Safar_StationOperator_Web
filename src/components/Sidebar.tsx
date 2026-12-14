import { NavLink } from 'react-router-dom';
import { TRANSLATIONS } from '../i18n/translations';
import type { Language } from '../types';
import {
  CashIcon,
  ClipboardCheckIcon,
  DashboardIcon,
  IdCardIcon,
  SeatIcon,
} from './Icons';

interface SidebarProps {
  lang: Language;
  pendingCount: number;
}

export function Sidebar({ lang, pendingCount }: SidebarProps) {
  const t = TRANSLATIONS[lang];

  const items = [
    { to: '/', label: t.nav.dashboard, icon: DashboardIcon, end: true },
    { to: '/trips', label: t.nav.trips, icon: ClipboardCheckIcon, badge: pendingCount },
    { to: '/ticketing', label: t.nav.ticketing, icon: SeatIcon },
    { to: '/drivers', label: t.nav.drivers, icon: IdCardIcon },
    { to: '/settlements', label: t.nav.settlements, icon: CashIcon },
  ];

  return (
    <aside className="sidebar" aria-label="Primary navigation">
      <nav className="sidebar-nav">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              <span className="nav-link-inner">
                <Icon size={17} />
                <span>{item.label}</span>
              </span>
              {typeof item.badge === 'number' && item.badge > 0 && (
                <span className="nav-badge tabular">{item.badge}</span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="gate-status-card">
        <div className="gate-status-title">{t.gateStatusTitle}</div>
        <div className="gate-status-value">
          <span className="status-dot-green" aria-hidden="true" />
          <span>{t.gateStatusValue}</span>
        </div>
      </div>
    </aside>
  );
}
