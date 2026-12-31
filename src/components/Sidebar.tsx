import { NavLink } from 'react-router-dom';
import { TRANSLATIONS } from '../i18n/translations';
import type { Language } from '../types';
import {
  CashIcon,
  ClipboardCheckIcon,
  DashboardIcon,
  IdCardIcon,
  QueueIcon,
  SeatIcon,
} from './Icons';

interface SidebarProps {
  lang: Language;
  pendingCount: number;
  waitingQueueCount?: number;
}

export function Sidebar({ lang, pendingCount, waitingQueueCount = 0 }: SidebarProps) {
  const t = TRANSLATIONS[lang];

  const items = [
    { to: '/', label: t.nav.dashboard, icon: DashboardIcon, end: true },
    { to: '/trips', label: t.nav.trips, icon: ClipboardCheckIcon, badge: pendingCount },
    { to: '/ticketing', label: t.nav.ticketing, icon: SeatIcon },
    { to: '/queue', label: t.nav.queue, icon: QueueIcon, badge: waitingQueueCount },
    { to: '/drivers', label: t.nav.drivers, icon: IdCardIcon },
    { to: '/settlements', label: t.nav.settlements, icon: CashIcon },
  ];

  return (
    <aside className="sf-sidebar" aria-label="Primary navigation">
      <div className="sf-sb-brand sf-sb-brand-vertical">
        <img
          src="/safar-logo-vertical-light.svg"
          alt="Safar"
          className="sf-sb-logo-vertical"
        />
      </div>

      <nav className="sf-sb-nav">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `sf-sb-link${isActive ? ' active' : ''}`}
            >
              <span className="sf-sb-link-inner">
                <span className="sf-sb-icon">
                  <Icon size={18} />
                </span>
                <span>{item.label}</span>
              </span>
              {typeof item.badge === 'number' && item.badge > 0 && (
                <span className="sf-sb-badge sf-sb-badge-alert tabular">{item.badge}</span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="sf-sb-footer">
        <div className="sf-sb-status-card">
          <div className="sf-sb-status-label">{t.gateStatusTitle}</div>
          <div className="sf-sb-status-value">
            <span className="sf-sb-status-dot" aria-hidden="true" />
            <span>{t.gateStatusValue}</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
