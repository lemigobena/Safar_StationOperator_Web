import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import type { Language } from '../types';

interface DashboardLayoutProps {
  operatorName: string;
  operatorEmail: string;
  stationName: string;
  lang: Language;
  pendingCount: number;
  waitingQueueCount: number;
  onLangChange: (lang: Language) => void;
  onLogout: () => void;
}

export function DashboardLayout({
  operatorName,
  operatorEmail,
  stationName,
  lang,
  pendingCount,
  waitingQueueCount,
  onLangChange,
  onLogout,
}: DashboardLayoutProps) {
  return (
    <div className="portal-frame">
      <Navbar
        operatorName={operatorName}
        operatorEmail={operatorEmail}
        stationName={stationName}
        lang={lang}
        onLangChange={onLangChange}
        onLogout={onLogout}
      />
      <div className="app-shell">
        <Sidebar
          lang={lang}
          pendingCount={pendingCount}
          waitingQueueCount={waitingQueueCount}
        />
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
