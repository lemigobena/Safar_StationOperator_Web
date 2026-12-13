import { NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard' },
  { to: '/trips', label: 'Trips & Approvals' },
  { to: '/ticketing', label: 'Walk-in Ticketing' },
  { to: '/drivers', label: 'Driver Check-In' },
];

export function Sidebar() {
  return (
    <aside className="sidebar" aria-label="Primary navigation">
      <div className="brand">
        <div className="brand-mark">S</div>
        <div>
          <div className="brand-name">SAFAR</div>
          <div className="brand-role">Station Operator</div>
        </div>
      </div>
      {NAV_ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/'}
          className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
        >
          {item.label}
        </NavLink>
      ))}
    </aside>
  );
}
