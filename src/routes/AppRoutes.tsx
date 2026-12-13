import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { loginOperator } from '../api/auth.api';
import { INITIAL_DRIVERS } from '../api/drivers.api';
import { INITIAL_TRIPS } from '../api/trips.api';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { DashboardPage } from '../pages/DashboardPage';
import { DriverCheckInPage } from '../pages/DriverCheckInPage';
import { LoginPage } from '../pages/LoginPage';
import { TicketingPage } from '../pages/TicketingPage';
import { TripsPage } from '../pages/TripsPage';
import type { DriverProfile, Language, TripRecord } from '../types';

export function AppRoutes() {
  const [user, setUser] = useState<ReturnType<typeof loginOperator> | null>(() => loginOperator(''));
  const [lang, setLang] = useState<Language>('EN');
  const [trips, setTrips] = useState<TripRecord[]>(INITIAL_TRIPS);
  const [drivers, setDrivers] = useState<DriverProfile[]>(INITIAL_DRIVERS);

  const handleApprove = (tripId: string, passed: boolean) => {
    setTrips((prev) =>
      prev.map((t) =>
        t.id === tripId
          ? {
              ...t,
              status: passed ? 'Approved' : 'Rejected',
              approvalCode: passed ? `APR-2026-${Math.floor(1000 + Math.random() * 9000)}` : undefined,
            }
          : t
      )
    );
  };

  const handleBookWalkIn = (tripId: string) => {
    setTrips((prev) =>
      prev.map((t) => (t.id === tripId ? { ...t, bookedSeats: Math.min(t.capacity, t.bookedSeats + 1) } : t))
    );
  };

  const handleRegisterDriver = (driver: Omit<DriverProfile, 'id' | 'settlementDueEtb'>) => {
    setDrivers((prev) => [{ ...driver, id: `drv-${Date.now()}`, settlementDueEtb: 0 }, ...prev]);
  };

  const handleSettleDriver = (driverId: string) => {
    setDrivers((prev) => prev.map((d) => (d.id === driverId ? { ...d, settlementDueEtb: 0 } : d)));
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            user ? (
              <Navigate to="/" replace />
            ) : (
              <LoginPage onLogin={(email) => setUser(loginOperator(email))} />
            )
          }
        />
        <Route
          path="/"
          element={
            <ProtectedRoute isAuthenticated={Boolean(user)}>
              <DashboardLayout
                station={user?.station ?? ''}
                operatorName={user?.name ?? ''}
                lang={lang}
                onLangChange={setLang}
                onLogout={() => setUser(null)}
              />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardPage trips={trips} />} />
          <Route path="trips" element={<TripsPage trips={trips} onApprove={handleApprove} />} />
          <Route path="ticketing" element={<TicketingPage trips={trips} onBookWalkIn={handleBookWalkIn} />} />
          <Route
            path="drivers"
            element={
              <DriverCheckInPage
                drivers={drivers}
                onRegisterDriver={handleRegisterDriver}
                onSettleDriver={handleSettleDriver}
              />
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
