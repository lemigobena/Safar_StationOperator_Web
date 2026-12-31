import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { logoutOperator } from '../api/auth.api';
import {
  getAuthToken,
  getStoredUser,
  type StoredOperatorUser,
} from '../api/client';
import { fetchDriversApi, INITIAL_DRIVERS, registerDriverApi } from '../api/drivers.api';
import { createSettlementApi } from '../api/settlements.api';
import {
  decideApprovalApi,
  fetchDashboardApi,
  INITIAL_TRIPS,
} from '../api/trips.api';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { DashboardPage } from '../pages/DashboardPage';
import { DriverCheckInPage } from '../pages/DriverCheckInPage';
import { LoginPage } from '../pages/LoginPage';
import { SeatQueuePage } from '../pages/SeatQueuePage';
import { SettlementsPage } from '../pages/SettlementsPage';
import { TicketingPage } from '../pages/TicketingPage';
import { TripsPage } from '../pages/TripsPage';
import type {
  DriverProfile,
  DriverStatus,
  Language,
  QueueEntry,
  TripRecord,
} from '../types';

export function AppRoutes() {
  const [user, setUser] = useState<StoredOperatorUser | null>(() => getStoredUser());
  const [lang, setLang] = useState<Language>('EN');
  const [trips, setTrips] = useState<TripRecord[]>(INITIAL_TRIPS);
  const [drivers, setDrivers] = useState<DriverProfile[]>(INITIAL_DRIVERS);
  const [queue, setQueue] = useState<QueueEntry[]>([]);

  const hydrateFromApi = useCallback(async () => {
    if (!getAuthToken()) return;
    try {
      const [dashboard, driverList] = await Promise.all([
        fetchDashboardApi(),
        fetchDriversApi(),
      ]);
      if (dashboard.queue.length > 0) {
        setTrips(dashboard.queue);
      }
      if (driverList.items.length > 0) {
        setDrivers(
          driverList.items.map((d) => ({
            ...d,
            settlementDueEtb: d.settlementDueEtb ?? 0,
          }))
        );
      }
    } catch {
      // Keep local seed data when API server is offline
    }
  }, []);

  useEffect(() => {
    if (!getAuthToken()) return;
    let cancelled = false;
    Promise.all([fetchDashboardApi(), fetchDriversApi()])
      .then(([dashboard, driverList]) => {
        if (cancelled) return;
        if (dashboard.queue.length > 0) {
          setTrips(dashboard.queue);
        }
        if (driverList.items.length > 0) {
          setDrivers(
            driverList.items.map((d) => ({
              ...d,
              settlementDueEtb: d.settlementDueEtb ?? 0,
            }))
          );
        }
      })
      .catch(() => {
        // Keep local seed data when API server is offline
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const pendingAprCount = trips.filter(
    (tr) => tr.status === 'Pending' || tr.status === 'Announced'
  ).length;
  const waitingQueueCount = queue.filter((q) => q.status === 'Waiting').length;

  const handleApprove = (
    tripId: string,
    passed: boolean,
    reason?: string,
    approvalCode?: string,
    moveToQueue = false
  ) => {
    const targetTrip = trips.find((tr) => tr.id === tripId);

    if (getAuthToken()) {
      void decideApprovalApi({
        tripId,
        capabilityPassed: passed,
        ...(reason ? { reason } : {}),
      })
        .then((res) => {
          setTrips((prev) =>
            prev.map((tr) =>
              tr.id === tripId
                ? {
                    ...tr,
                    status: res.decision === 'Approved' ? 'Approved' : 'Flagged',
                    flaggedByOperator: res.decision === 'Rejected',
                    approvalCode: res.decision === 'Approved' ? res.approvalCode : undefined,
                    holdCode: res.decision === 'Rejected' ? res.approvalCode : undefined,
                    rejectionReason: res.reason,
                  }
                : tr
            )
          );
        })
        .catch(() => {
          // optimistic fallback below handles offline state
        });
    }

    setTrips((prev) =>
      prev.map((tr) =>
        tr.id === tripId
          ? {
              ...tr,
              status: passed ? 'Approved' : 'Flagged',
              flaggedByOperator: !passed,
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

    if (!passed && moveToQueue && targetTrip && targetTrip.bookedSeats > 0) {
      const entry: QueueEntry = {
        id: `q-${Date.now()}`,
        route: targetTrip.route,
        passengerName: `Affected passengers (${targetTrip.plateNo})`,
        phone: 'See trip manifest',
        seatsRequested: targetTrip.bookedSeats,
        source: 'Driver Cancelled',
        sourceTripId: targetTrip.id,
        ...(reason ? { note: reason } : {}),
        status: 'Waiting',
        createdAt: new Date().toISOString(),
      };
      setQueue((prev) => [entry, ...prev]);
    }
  };

  const handleMarkDeparted = (tripId: string) => {
    setTrips((prev) =>
      prev.map((tr) => (tr.id === tripId ? { ...tr, status: 'Departed' } : tr))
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

  const handleAddToQueue = (entry: Omit<QueueEntry, 'id' | 'status' | 'createdAt'>) => {
    setQueue((prev) => [
      {
        ...entry,
        id: `q-${Date.now()}`,
        status: 'Waiting',
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  const handleAssignQueueEntry = (entryId: string, tripId: string) => {
    const entry = queue.find((item) => item.id === entryId);
    if (!entry) return;
    setQueue((prev) =>
      prev.map((item) =>
        item.id === entryId ? { ...item, status: 'Assigned', assignedTripId: tripId } : item
      )
    );
    handleBookWalkIn(tripId, entry.seatsRequested);
  };

  const handleCancelQueueEntry = (entryId: string) => {
    setQueue((prev) =>
      prev.map((item) => (item.id === entryId ? { ...item, status: 'Cancelled' } : item))
    );
  };

  const handleRegisterDriver = (driver: Omit<DriverProfile, 'id' | 'settlementDueEtb'>) => {
    const tempId = `drv-${Date.now()}`;
    setDrivers((prev) => [{ ...driver, id: tempId, settlementDueEtb: 0 }, ...prev]);

    if (getAuthToken()) {
      void registerDriverApi({
        name: driver.name,
        phone: driver.phone,
        nationalId: driver.nationalId,
        licenseNo: driver.licenseNo,
        licenseExpiry: driver.licenseExpiry,
        routePermitExpiry: driver.routePermitExpiry,
        plateNo: driver.plateNo,
        seatCapacity: driver.seatCapacity,
      })
        .then((created) => {
          setDrivers((prev) =>
            prev.map((d) =>
              d.id === tempId ? { ...created, settlementDueEtb: 0 } : d
            )
          );
        })
        .catch(() => {
          // keep local entry if offline
        });
    }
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
              settledBy: user?.name?.split(' ')[0] ? `${user.name.split(' ')[0]} T.` : 'Operator',
            }
          : tr
      )
    );

    if (getAuthToken()) {
      void createSettlementApi({ tripId })
        .then((settlement) => {
          setTrips((prev) =>
            prev.map((tr) =>
              tr.id === tripId
                ? {
                    ...tr,
                    settlementStatus: 'Settled',
                    settlementVoucher: settlement.voucherNo,
                    settledAt: settlement.settledAt,
                  }
                : tr
            )
          );
        })
        .catch(() => {
          // keep optimistic settled state if offline
        });
    }
  };

  const handleLogin = (loggedInUser: StoredOperatorUser) => {
    setUser(loggedInUser);
    void hydrateFromApi();
  };

  const handleLogout = () => {
    logoutOperator();
    setUser(null);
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
              <LoginPage lang={lang} onLangChange={setLang} onLogin={handleLogin} />
            )
          }
        />
        <Route
          path="/"
          element={
            <ProtectedRoute isAuthenticated={Boolean(user)}>
              <DashboardLayout
                operatorName={user?.name ?? 'Operator'}
                operatorEmail={user?.email ?? ''}
                stationName={user?.station ?? 'Mercato Station'}
                lang={lang}
                pendingCount={pendingAprCount}
                waitingQueueCount={waitingQueueCount}
                onLangChange={setLang}
                onLogout={handleLogout}
              />
            </ProtectedRoute>
          }
        >
          <Route
            index
            element={
              <DashboardPage
                trips={trips}
                operatorName={user?.name ?? 'Operator'}
                stationName={user?.station ?? 'Mercato Station'}
                lang={lang}
                onApprove={handleApprove}
                onMarkDeparted={handleMarkDeparted}
              />
            }
          />
          <Route
            path="trips"
            element={
              <TripsPage
                trips={trips}
                operatorName={user?.name ?? 'Operator'}
                lang={lang}
                onApprove={handleApprove}
                onMarkDeparted={handleMarkDeparted}
              />
            }
          />
          <Route
            path="ticketing"
            element={<TicketingPage trips={trips} lang={lang} onBookWalkIn={handleBookWalkIn} />}
          />
          <Route
            path="queue"
            element={
              <SeatQueuePage
                queue={queue}
                trips={trips}
                onAddToQueue={handleAddToQueue}
                onAssignEntry={handleAssignQueueEntry}
                onCancelEntry={handleCancelQueueEntry}
              />
            }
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
                operatorName={user?.name ?? 'Operator'}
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
