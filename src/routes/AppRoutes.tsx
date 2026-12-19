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
import { SettlementsPage } from '../pages/SettlementsPage';
import { TicketingPage } from '../pages/TicketingPage';
import { TripsPage } from '../pages/TripsPage';
import type { DriverProfile, DriverStatus, Language, TripRecord } from '../types';

export function AppRoutes() {
  const [user, setUser] = useState<ReturnType<typeof loginOperator> | null>(() => loginOperator(''));
  const [lang, setLang] = useState<Language>('EN');
  const [trips, setTrips] = useState<TripRecord[]>(INITIAL_TRIPS);
  const [drivers, setDrivers] = useState<DriverProfile[]>(INITIAL_DRIVERS);

  const pendingAprCount = trips.filter(
    (tr) => tr.status === 'Pending' || tr.status === 'Announced'
  ).length;

  const handleApprove = (
    tripId: string,
    passed: boolean,
    reason?: string,
    approvalCode?: string
  ) => {
    setTrips((prev) =>
      prev.map((tr) =>
        tr.id === tripId
          ? {
              ...tr,
              status: passed ? 'Approved' : 'Flagged',
              approvalCode: passed
                ? approvalCode ?? `APR-2026-${Math.floor(1000 + Math.random() * 9000)}`
                : undefined,
              holdCode: passed ? undefined : `HOLD-${Math.floor(100 + Math.random() * 899)}`,
              rejectionReason: passed ? undefined : reason,
              settlementStatus: passed ? tr.settlementStatus ?? 'Pending' : tr.settlementStatus,
            }
          : tr
      )
    );
  };

  const handleBookWalkIn = (tripId: string, seatCount: number) => {
    setTrips((prev) =>
      prev.map((tr) =>
        tr.id === tripId
          ? {
              ...tr,
              bookedSeats: Math.min(tr.capacity, tr.bookedSeats + seatCount),
              walkInBookings: tr.walkInBookings + seatCount,
            }
          : tr
      )
    );
  };

  const handleRegisterDriver = (driver: Omit<DriverProfile, 'id' | 'settlementDueEtb'>) => {
    setDrivers((prev) => [{ ...driver, id: `drv-${Date.now()}`, settlementDueEtb: 0 }, ...prev]);
  };

  const handleUpdateDriverStatus = (driverId: string, status: DriverStatus) => {
    setDrivers((prev) => prev.map((d) => (d.id === driverId ? { ...d, status } : d)));
  };

  const handleSettleTrip = (tripId: string) => {
    const nowTime = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    setTrips((prev) =>
      prev.map((tr) =>
        tr.id === tripId
          ? {
              ...tr,
              settlementStatus: 'Settled',
              settlementVoucher: tr.settlementVoucher ?? `STL-2026-${Math.floor(1000 + Math.random() * 9000)}`,
              settledAt: `${nowTime} EAT`,
              settledBy: user?.name?.split(' ')[0] ? `${user.name.split(' ')[0]} T.` : 'Abebe T.',
            }
          : tr
      )
    );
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
              <LoginPage
                lang={lang}
                onLangChange={setLang}
                onLogin={(email) => setUser(loginOperator(email))}
              />
            )
          }
        />
        <Route
          path="/"
          element={
            <ProtectedRoute isAuthenticated={Boolean(user)}>
              <DashboardLayout
                operatorName={user?.name ?? 'Abebe Tadesse'}
                lang={lang}
                pendingCount={pendingAprCount}
                onLangChange={setLang}
                onLogout={() => setUser(null)}
              />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardPage trips={trips} lang={lang} />} />
          <Route
            path="trips"
            element={
              <TripsPage
                trips={trips}
                operatorName={user?.name ?? 'Abebe Tadesse'}
                lang={lang}
                onApprove={handleApprove}
              />
            }
          />
          <Route
            path="ticketing"
            element={<TicketingPage trips={trips} lang={lang} onBookWalkIn={handleBookWalkIn} />}
          />
          <Route
            path="drivers"
            element={
              <DriverCheckInPage
                drivers={drivers}
                lang={lang}
                onRegisterDriver={handleRegisterDriver}
                onUpdateDriverStatus={handleUpdateDriverStatus}
              />
            }
          />
          <Route
            path="settlements"
            element={
              <SettlementsPage
                trips={trips}
                operatorName={user?.name ?? 'Abebe Tadesse'}
                lang={lang}
                onSettleTrip={handleSettleTrip}
              />
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
