import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import type { Language } from '../types';

interface DashboardLayoutProps {
  operatorName: string;
  lang: Language;
  pendingCount: number;
  onLangChange: (lang: Language) => void;
  onLogout: () => void;
}

export function DashboardLayout({
  operatorName,
  lang,
  pendingCount,
  onLangChange,
  onLogout,
}: DashboardLayoutProps) {
  return (
    <div className="portal-frame">
      <Navbar
        operatorName={operatorName}
        lang={lang}
        onLangChange={onLangChange}
        onLogout={onLogout}
      />
      <div className="app-shell">
        <Sidebar lang={lang} pendingCount={pendingCount} />
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
