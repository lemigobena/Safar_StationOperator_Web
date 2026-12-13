import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import type { Language } from '../types';

interface DashboardLayoutProps {
  station: string;
  operatorName: string;
  lang: Language;
  onLangChange: (lang: Language) => void;
  onLogout: () => void;
}

export function DashboardLayout({
  station,
  operatorName,
  lang,
  onLangChange,
  onLogout,
}: DashboardLayoutProps) {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-col">
        <Navbar
          station={station}
          operatorName={operatorName}
          lang={lang}
          onLangChange={onLangChange}
          onLogout={onLogout}
        />
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
