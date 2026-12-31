import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CapabilityCheckModal } from '../components/CapabilityCheckModal';
import { BusIcon, CashIcon, ClipboardCheckIcon } from '../components/Icons';
import { RejectDepartureModal } from '../components/RejectDepartureModal';
import { TRANSLATIONS } from '../i18n/translations';
import type { Language, TripRecord } from '../types';
import { getCurrentShiftLabel } from '../utils/shift';

interface DashboardPageProps {
  trips: TripRecord[];
  operatorName: string;
  stationName: string;
  lang: Language;
  onApprove: (
    tripId: string,
    passed: boolean,
    reason?: string,
    approvalCode?: string,
    moveToQueue?: boolean
  ) => void;
  onMarkDeparted: (tripId: string) => void;
}

const PAGE_SIZE = 10;

export function DashboardPage({
  trips,
  operatorName,
  stationName,
  lang,
  onApprove,
  onMarkDeparted,
}: DashboardPageProps) {
  const t = TRANSLATIONS[lang];
  const [page, setPage] = useState(1);
  const [aprTrip, setAprTrip] = useState<TripRecord | null>(null);
  const [rejectState, setRejectState] = useState<{ trip: TripRecord; failedItems: string[] } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const pendingCount = trips.filter((tr) => tr.status === 'Pending' || tr.status === 'Announced').length;
  const totalTrips = trips.length;
  const totalPages = Math.max(1, Math.ceil(totalTrips / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);

  const paginatedTrips = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return trips.slice(start, start + PAGE_SIZE);
  }, [trips, currentPage]);

  const dailyRevenue = trips
    .filter((tr) => tr.settlementStatus === 'Settled')
    .reduce((sum, tr) => sum + tr.bookedSeats * tr.fareEtb, 0);

  const [formattedDate] = useState(() =>
    new Intl.DateTimeFormat('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date())
  );
  const [shiftLabel] = useState(() => getCurrentShiftLabel());

  const startIndex = totalTrips === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const endIndex = Math.min(currentPage * PAGE_SIZE, totalTrips);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t.dashboard.title}</h1>
          <p className="page-subtitle">
            {stationName} &bull; {formattedDate} &bull; Active Dispatch Queue
          </p>
        </div>
        <div className="shift-pill mono">{shiftLabel}</div>
      </div>

      {toast && (
        <div className="settled-banner" role="status">
          <span>{toast}</span>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            style={{ background: '#fff' }}
            onClick={() => setToast(null)}
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="kpi-grid">
        <div className="card kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">{t.dashboard.departures}</span>
            <span className="kpi-icon-teal"><BusIcon size={18} /></span>
          </div>
          <div className="kpi-bottom">
            <span className="kpi-value">{totalTrips}</span>
            <span className="kpi-meta">{t.dashboard.scheduledToday}</span>
          </div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">{t.dashboard.pendingApprovals}</span>
            <span className="kpi-icon-amber"><ClipboardCheckIcon size={18} /></span>
          </div>
          <div className="kpi-bottom">
            <span className="kpi-value">{pendingCount}</span>
            <span className="kpi-meta">{t.dashboard.awaitingApr}</span>
          </div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">{t.dashboard.todaysRevenue}</span>
            <span className="kpi-icon-teal"><CashIcon size={18} /></span>
          </div>
          <div className="kpi-bottom">
            <span className="kpi-value">{dailyRevenue.toLocaleString()} ETB</span>
            <span className="kpi-meta">{t.dashboard.walkInSettled}</span>
          </div>
        </div>
      </div>

      <div className="table-card">
        <div className="table-card-header">
          <div>
            <h2 className="table-card-title">{t.dashboard.tableTitle}</h2>
            <p className="table-card-subtitle">{t.dashboard.tableSubtitle}</p>
          </div>
          <span className="table-card-count tabular">
            Showing {startIndex}–{endIndex} of {totalTrips} trips
          </span>
        </div>

        <div tabIndex={0} role="region" aria-label={t.dashboard.tableTitle} className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Route</th>
                <th>Plate</th>
                <th>Driver NID</th>
                <th>Seats</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedTrips.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: '#64748b', padding: '28px 18px' }}>
                    No departures scheduled yet.
                  </td>
                </tr>
              ) : (
                paginatedTrips.map((trip) => {
                  const isDeparted = trip.status === 'Departed';
                  const isFlagged = trip.status === 'Flagged' || trip.status === 'Rejected';
                  return (
                    <tr key={trip.id}>
                      <td>
                        <div className="cell-primary">{trip.route}</div>
                        <div className="cell-sub mono">
                          {trip.plannedDeparture} &bull; {trip.bay}
                        </div>
                      </td>
                      <td className="mono">{trip.plateNo}</td>
                      <td className="mono">{trip.driverNid}</td>
                      <td className="tabular">
                        {trip.bookedSeats}/{trip.capacity}
                      </td>
                      <td>
                        <span className={`badge badge-${trip.status.toLowerCase()}`}>{trip.status}</span>
                      </td>
                      <td>
                        <div className="action-group">
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => {
                              if (isFlagged) {
                                setRejectState({ trip, failedItems: ['Inspection Hold'] });
                              } else {
                                setAprTrip(trip);
                              }
                            }}
                          >
                            {isFlagged ? 'Inspect Issue' : t.dashboard.aprCheck}
                          </button>
                          {isDeparted || isFlagged ? (
                            <button type="button" className="btn btn-outline btn-sm" disabled>
                              {t.dashboard.walkIn}
                            </button>
                          ) : (
                            <Link
                              to={`/ticketing?trip=${trip.id}`}
                              className="btn btn-primary btn-sm"
                              style={{ textDecoration: 'none' }}
                            >
                              {t.dashboard.walkIn}
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="pagination-bar">
          <span className="tabular">
            Page {currentPage} of {totalPages}
          </span>
          <div className="action-group">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {aprTrip && (
        <CapabilityCheckModal
          trip={aprTrip}
          operatorName={operatorName}
          onClose={() => setAprTrip(null)}
          onApprove={(tripId, code) => {
            onApprove(tripId, true, undefined, code);
            setToast(`Approved ${aprTrip.route} (${aprTrip.plateNo}) — code ${code}.`);
            setAprTrip(null);
          }}
          onMarkDeparted={(tripId) => {
            onMarkDeparted(tripId);
            setToast(`Marked ${aprTrip.route} (${aprTrip.plateNo}) as Departed.`);
            setAprTrip(null);
          }}
          onOpenReject={(failedItems) => {
            const target = aprTrip;
            setAprTrip(null);
            setRejectState({ trip: target, failedItems });
          }}
        />
      )}

      {rejectState && (
        <RejectDepartureModal
          trip={rejectState.trip}
          failedItems={rejectState.failedItems}
          onClose={() => setRejectState(null)}
          onConfirmReject={(tripId, reason, moveToQueue) => {
            onApprove(tripId, false, reason, undefined, moveToQueue);
            setToast(
              moveToQueue && rejectState.trip.bookedSeats > 0
                ? `Flagged ${rejectState.trip.route} (${rejectState.trip.plateNo}) and transferred ${rejectState.trip.bookedSeats} booked passenger(s) to Seat Queue.`
                : `Flagged ${rejectState.trip.route} (${rejectState.trip.plateNo}) manually.`
            );
            setRejectState(null);
          }}
        />
      )}
    </div>
  );
}
