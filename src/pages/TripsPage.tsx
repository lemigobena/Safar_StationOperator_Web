import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CapabilityCheckModal } from '../components/CapabilityCheckModal';
import { SearchIcon } from '../components/Icons';
import { RejectDepartureModal } from '../components/RejectDepartureModal';
import { TRANSLATIONS } from '../i18n/translations';
import type { Language, TripRecord } from '../types';

interface TripsPageProps {
  trips: TripRecord[];
  operatorName: string;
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

type StatusFilter = 'ALL' | 'PENDING' | 'APPROVED' | 'FLAGGED' | 'DEPARTED';

export function TripsPage({
  trips,
  operatorName,
  lang,
  onApprove,
  onMarkDeparted,
}: TripsPageProps) {
  const t = TRANSLATIONS[lang];
  const [searchParams] = useSearchParams();
  const initialTripParam = searchParams.get('trip');
  const initialMatch = initialTripParam
    ? trips.find((tr) => tr.id === initialTripParam) ?? null
    : null;
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [routeFilter, setRouteFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [aprTrip, setAprTrip] = useState<TripRecord | null>(
    initialMatch && initialMatch.status !== 'Flagged' && initialMatch.status !== 'Rejected'
      ? initialMatch
      : null
  );
  const [rejectState, setRejectState] = useState<{ trip: TripRecord; failedItems: string[] } | null>(
    initialMatch && (initialMatch.status === 'Flagged' || initialMatch.status === 'Rejected')
      ? { trip: initialMatch, failedItems: ['Inspection Hold'] }
      : null
  );
  const [toast, setToast] = useState<string | null>(null);

  const routes = useMemo(() => Array.from(new Set(trips.map((tr) => tr.route))), [trips]);

  const counts = useMemo(
    () => ({
      all: trips.length,
      pending: trips.filter((tr) => tr.status === 'Pending' || tr.status === 'Announced').length,
      approved: trips.filter((tr) => tr.status === 'Approved' || tr.status === 'Boarding').length,
      flagged: trips.filter((tr) => tr.status === 'Flagged' || tr.status === 'Rejected').length,
      departed: trips.filter((tr) => tr.status === 'Departed').length,
    }),
    [trips]
  );

  const filteredTrips = useMemo(() => {
    const q = search.trim().toLowerCase();
    return trips.filter((tr) => {
      if (statusFilter === 'PENDING' && tr.status !== 'Pending' && tr.status !== 'Announced') return false;
      if (statusFilter === 'APPROVED' && tr.status !== 'Approved' && tr.status !== 'Boarding') return false;
      if (statusFilter === 'FLAGGED' && tr.status !== 'Flagged' && tr.status !== 'Rejected') return false;
      if (statusFilter === 'DEPARTED' && tr.status !== 'Departed') return false;
      if (routeFilter !== 'ALL' && tr.route !== routeFilter) return false;
      if (q) {
        const hay = `${tr.plateNo} ${tr.driverNid} ${tr.driverName} ${tr.approvalCode ?? ''} ${tr.holdCode ?? ''}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [trips, statusFilter, routeFilter, search]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t.trips.title}</h1>
          <p className="page-subtitle">{t.trips.subtitle}</p>
        </div>
        <div className="shift-pill mono">QUEUE: {counts.pending} PENDING APR</div>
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

      <div className="filter-bar">
        <div className="pill-tabs" role="tablist" aria-label="Filter trips by status">
          {(
            [
              ['ALL', `${t.trips.allTrips} (${counts.all})`],
              ['PENDING', `${t.trips.pendingApr} (${counts.pending})`],
              ['APPROVED', `${t.trips.approved} (${counts.approved})`],
              ['FLAGGED', `${t.trips.flagged} (${counts.flagged})`],
              ['DEPARTED', `${t.trips.departed} (${counts.departed})`],
            ] as [StatusFilter, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={statusFilter === key}
              className={`pill-tab${statusFilter === key ? ' active' : ''}`}
              onClick={() => setStatusFilter(key)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="filter-controls">
          <select
            aria-label="Filter by route"
            value={routeFilter}
            onChange={(e) => setRouteFilter(e.target.value)}
            style={{ width: 'auto', minWidth: 150 }}
          >
            <option value="ALL">{t.trips.allRoutes}</option>
            {routes.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <div className="search-input-wrap">
            <SearchIcon size={15} />
            <input
              type="search"
              aria-label="Search trips"
              placeholder={t.trips.searchPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="table-card">
        <div className="table-card-header">
          <h2 className="table-card-title">{t.trips.queueTitle}</h2>
          <span className="table-card-count tabular">
            Showing {filteredTrips.length} of {trips.length} scheduled trips
          </span>
        </div>

        <div tabIndex={0} role="region" aria-label={t.trips.queueTitle} className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Route &amp; Bay</th>
                <th>Plate</th>
                <th>Driver &amp; NID</th>
                <th>License &amp; Permit</th>
                <th>APR Code</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredTrips.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: '#64748b', padding: '28px 18px' }}>
                    No departures match the current filter.
                  </td>
                </tr>
              ) : (
                filteredTrips.map((trip) => {
                  const isPending = trip.status === 'Pending' || trip.status === 'Announced';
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
                      <td>
                        <div className="cell-primary">{trip.driverName}</div>
                        <div className="cell-sub mono">{trip.driverNid}</div>
                      </td>
                      <td style={{ color: trip.licenseValid ? '#15803d' : '#b91c1c', fontWeight: 600 }}>
                        {trip.licenseValid ? `Valid ${trip.licenseExpiry}` : 'License Expired'}
                      </td>
                      <td className="mono">
                        {trip.approvalCode ? (
                          <span style={{ color: '#0f5c53', fontWeight: 700 }}>{trip.approvalCode}</span>
                        ) : trip.holdCode ? (
                          <span style={{ color: '#b91c1c', fontWeight: 700 }}>{trip.holdCode}</span>
                        ) : (
                          <span style={{ color: '#64748b' }}>Awaiting Check</span>
                        )}
                      </td>
                      <td>
                        <span className={`badge badge-${trip.status.toLowerCase()}`}>{trip.status}</span>
                      </td>
                      <td>
                        {isPending ? (
                          <button type="button" className="btn btn-primary btn-sm" onClick={() => setAprTrip(trip)}>
                            {t.trips.runApr}
                          </button>
                        ) : isFlagged ? (
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => setRejectState({ trip, failedItems: ['Brakes'] })}
                          >
                            {t.trips.inspectIssue}
                          </button>
                        ) : (
                          <button type="button" className="btn btn-outline btn-sm" onClick={() => setAprTrip(trip)}>
                            {t.trips.viewSlip}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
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
                ? `Flagged ${rejectState.trip.route} (${rejectState.trip.plateNo}) and moved ${rejectState.trip.bookedSeats} booked passenger(s) to Seat Queue.`
                : `Flagged ${rejectState.trip.route} (${rejectState.trip.plateNo}) manually.`
            );
            setRejectState(null);
          }}
        />
      )}
    </div>
  );
}
