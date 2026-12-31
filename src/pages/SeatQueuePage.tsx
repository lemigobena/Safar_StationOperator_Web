import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { getAuthToken } from '../api/client';
import {
  decideQueueRequestApi,
  fetchQueueRequestsApi,
  type DriverQueueRequest,
} from '../api/queue.api';
import type { QueueEntry, QueueSource, QueueStatus, TripRecord } from '../types';

interface SeatQueuePageProps {
  queue: QueueEntry[];
  trips: TripRecord[];
  onAddToQueue: (entry: Omit<QueueEntry, 'id' | 'status' | 'createdAt'>) => void;
  onAssignEntry: (entryId: string, tripId: string) => void;
  onCancelEntry: (entryId: string) => void;
}

export function SeatQueuePage({
  queue,
  trips,
  onAddToQueue,
  onAssignEntry,
  onCancelEntry,
}: SeatQueuePageProps) {
  const [activeTab, setActiveTab] = useState<'waitlist' | 'driver-requests'>('waitlist');
  const [route, setRoute] = useState('Addis–Hawassa');
  const [passengerName, setPassengerName] = useState('');
  const [phone, setPhone] = useState('');
  const [seatsRequested, setSeatsRequested] = useState(1);
  const [source, setSource] = useState<QueueSource>('No Car Available');
  const [note, setNote] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | QueueStatus>('ALL');
  const [assigningEntry, setAssigningEntry] = useState<QueueEntry | null>(null);
  const [targetTripId, setTargetTripId] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  // Live backend driver queue requests (/api/queue-requests)
  const [driverRequests, setDriverRequests] = useState<DriverQueueRequest[]>([]);
  const [driverReqError, setDriverReqError] = useState<string | null>(null);
  const [driverReqLoading, setDriverReqLoading] = useState(false);
  const [rejectingRequest, setRejectingRequest] = useState<DriverQueueRequest | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    if (activeTab !== 'driver-requests' || !getAuthToken()) return;
    let cancelled = false;
    void fetchQueueRequestsApi()
      .then((res) => {
        if (!cancelled) setDriverRequests(res.requests ?? []);
      })
      .catch((err) => {
        if (!cancelled) {
          setDriverReqError(err instanceof Error ? err.message : 'Unable to load driver queue requests');
        }
      })
      .finally(() => {
        if (!cancelled) setDriverReqLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeTab]);

  const routes = useMemo(() => {
    const base = new Set(['Addis–Hawassa', 'Addis–Bahir Dar', 'Addis–Adama']);
    for (const tr of trips) base.add(tr.route);
    return Array.from(base);
  }, [trips]);

  const filteredQueue = useMemo(
    () => queue.filter((item) => (statusFilter === 'ALL' ? true : item.status === statusFilter)),
    [queue, statusFilter]
  );

  const waitingEntries = queue.filter((item) => item.status === 'Waiting');
  const waitingSeats = waitingEntries.reduce((sum, item) => sum + item.seatsRequested, 0);
  const cancelledDriverEntries = waitingEntries.filter((item) => item.source === 'Driver Cancelled').length;

  const availableTripsForAssign = useMemo(() => {
    if (!assigningEntry) return [];
    return trips.filter(
      (tr) =>
        tr.status !== 'Departed' &&
        tr.status !== 'Flagged' &&
        tr.status !== 'Rejected' &&
        !tr.flaggedByOperator &&
        tr.capacity - tr.bookedSeats >= assigningEntry.seatsRequested
    );
  }, [assigningEntry, trips]);

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    onAddToQueue({
      route,
      passengerName: passengerName.trim(),
      phone: phone.trim(),
      seatsRequested,
      source,
      ...(note.trim() ? { note: note.trim() } : {}),
    });
    setNotice(`Added ${passengerName.trim()} (${seatsRequested} seat${seatsRequested > 1 ? 's' : ''}) to ${route} queue.`);
    setPassengerName('');
    setPhone('');
    setSeatsRequested(1);
    setNote('');
  };

  const handleApproveDriverRequest = async (req: DriverQueueRequest) => {
    try {
      const result = await decideQueueRequestApi(req.id, { decision: 'Approved' });
      setDriverRequests((prev) =>
        prev.map((item) => (item.id === req.id ? result.request : item))
      );
      setNotice(`Approved driver ${req.driver.name} for ${req.origin} → ${req.destination}.`);
    } catch (err) {
      setDriverReqError(err instanceof Error ? err.message : 'Failed to approve request');
    }
  };

  const handleConfirmRejectDriverRequest = async () => {
    if (!rejectingRequest || rejectReason.trim().length < 2) return;
    try {
      const result = await decideQueueRequestApi(rejectingRequest.id, {
        decision: 'Rejected',
        reason: rejectReason.trim(),
      });
      setDriverRequests((prev) =>
        prev.map((item) => (item.id === rejectingRequest.id ? result.request : item))
      );
      setNotice(`Rejected driver ${rejectingRequest.driver.name}'s queue request.`);
      setRejectingRequest(null);
      setRejectReason('');
    } catch (err) {
      setDriverReqError(err instanceof Error ? err.message : 'Failed to reject request');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Seat Queue &amp; Waitlist Management</h1>
          <p className="page-subtitle">
            Manage waiting passengers when no car is available or a driver cancels, and review incoming driver queue requests.
          </p>
        </div>

        <div className="pill-tabs" role="tablist" aria-label="Queue sections">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'waitlist'}
            className={`pill-tab${activeTab === 'waitlist' ? ' active' : ''}`}
            onClick={() => setActiveTab('waitlist')}
          >
            Passenger Waitlist ({waitingEntries.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'driver-requests'}
            className={`pill-tab${activeTab === 'driver-requests' ? ' active' : ''}`}
            onClick={() => {
              setActiveTab('driver-requests');
              if (getAuthToken()) {
                setDriverReqLoading(true);
                setDriverReqError(null);
              }
            }}
          >
            Driver Queue Requests ({driverRequests.filter((r) => r.status === 'Pending').length})
          </button>
        </div>
      </div>

      {notice && (
        <div className="settled-banner" role="status">
          <span>{notice}</span>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            style={{ background: '#fff' }}
            onClick={() => setNotice(null)}
          >
            Dismiss
          </button>
        </div>
      )}

      {activeTab === 'waitlist' ? (
        <>
          <div className="kpi-grid">
            <div className="card kpi-card">
              <div className="kpi-label">Waiting Passengers</div>
              <div className="kpi-bottom">
                <span className="kpi-value">{waitingEntries.length}</span>
                <span className="kpi-meta">Currently queued</span>
              </div>
            </div>
            <div className="card kpi-card">
              <div className="kpi-label">Total Seats Queued</div>
              <div className="kpi-bottom">
                <span className="kpi-value">{waitingSeats}</span>
                <span className="kpi-meta">Awaiting dispatch</span>
              </div>
            </div>
            <div className="card kpi-card">
              <div className="kpi-label">Driver Cancelled Transfers</div>
              <div className="kpi-bottom">
                <span className="kpi-value">{cancelledDriverEntries}</span>
                <span className="kpi-meta">Priority re-assignment</span>
              </div>
            </div>
          </div>

          <div className="split-grid-drivers">
            <form className="card" onSubmit={handleAdd}>
              <h2 style={{ fontSize: '0.98rem', fontWeight: 800, marginBottom: 4 }}>
                Add Passenger to Queue
              </h2>
              <p className="page-subtitle" style={{ marginBottom: 14 }}>
                Queue walk-ins when no car is available or seats are full.
              </p>

              <div className="form-group">
                <label htmlFor="q-route">Route</label>
                <select id="q-route" value={route} onChange={(e) => setRoute(e.target.value)}>
                  {routes.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="q-name">Passenger Name</label>
                <input
                  id="q-name"
                  required
                  placeholder="Enter full name"
                  value={passengerName}
                  onChange={(e) => setPassengerName(e.target.value)}
                />
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label htmlFor="q-phone">Phone</label>
                  <input
                    id="q-phone"
                    type="tel"
                    required
                    placeholder="+2519..."
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="q-seats">Seats Needed</label>
                  <input
                    id="q-seats"
                    type="number"
                    min={1}
                    max={45}
                    required
                    value={seatsRequested}
                    onChange={(e) => setSeatsRequested(Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="q-source">Reason</label>
                <select
                  id="q-source"
                  value={source}
                  onChange={(e) => setSource(e.target.value as QueueSource)}
                >
                  <option value="No Car Available">No Car Available</option>
                  <option value="Walk-in Waitlist">Walk-in Waitlist</option>
                  <option value="Driver Cancelled">Driver Cancelled</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="q-note">Note (Optional)</label>
                <input
                  id="q-note"
                  placeholder="e.g., Next morning departure preferred"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Add to Seat Queue
              </button>
            </form>

            <section className="table-card">
              <div className="table-card-header">
                <h2 className="table-card-title">Waitlist Queue</h2>
                <div className="pill-tabs" role="tablist" aria-label="Filter queue status">
                  {(['ALL', 'Waiting', 'Assigned', 'Cancelled'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      role="tab"
                      aria-selected={statusFilter === status}
                      className={`pill-tab${statusFilter === status ? ' active' : ''}`}
                      onClick={() => setStatusFilter(status)}
                    >
                      {status === 'ALL' ? 'All' : status}
                    </button>
                  ))}
                </div>
              </div>

              <div tabIndex={0} role="region" aria-label="Waitlist Queue" className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Passenger</th>
                      <th>Route</th>
                      <th>Seats</th>
                      <th>Source</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredQueue.length === 0 ? (
                      <tr>
                        <td colSpan={7} style={{ textAlign: 'center', color: '#64748b', padding: '28px 18px' }}>
                          No passengers in the queue. When no car is available or a driver cancels, add or transfer passengers here.
                        </td>
                      </tr>
                    ) : (
                      filteredQueue.map((entry, idx) => (
                        <tr key={entry.id}>
                          <td className="mono">{idx + 1}</td>
                          <td>
                            <div className="cell-primary">{entry.passengerName}</div>
                            <div className="cell-sub mono">{entry.phone}</div>
                          </td>
                          <td>
                            <div className="cell-primary">{entry.route}</div>
                            {entry.note && <div className="cell-sub">{entry.note}</div>}
                          </td>
                          <td className="tabular">{entry.seatsRequested}</td>
                          <td>
                            <span
                              className={`badge ${
                                entry.source === 'Driver Cancelled' ? 'badge-flagged' : 'badge-pending'
                              }`}
                            >
                              {entry.source}
                            </span>
                          </td>
                          <td>
                            <span
                              className={`badge ${
                                entry.status === 'Assigned'
                                  ? 'badge-approved'
                                  : entry.status === 'Cancelled'
                                    ? 'badge-expired'
                                    : 'badge-boarding'
                              }`}
                            >
                              {entry.status}
                            </span>
                          </td>
                          <td>
                            {entry.status === 'Waiting' ? (
                              <div className="action-group">
                                <button
                                  type="button"
                                  className="btn btn-primary btn-sm"
                                  onClick={() => {
                                    setAssigningEntry(entry);
                                    setTargetTripId('');
                                  }}
                                >
                                  Assign Trip
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  onClick={() => onCancelEntry(entry.id)}
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <span className="mono" style={{ fontSize: '0.74rem', color: '#64748b' }}>
                                {entry.assignedTripId ?? '—'}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </>
      ) : (
        <section className="table-card">
          <div className="table-card-header">
            <div>
              <h2 className="table-card-title">Incoming Driver Queue Requests (`/api/queue-requests`)</h2>
              <p className="table-card-subtitle">
                Drivers requesting to take over high-demand routes with waiting passengers.
              </p>
            </div>
          </div>

          {!getAuthToken() && (
            <div style={{ padding: '16px 20px', fontSize: '0.84rem', color: '#64748b' }}>
              Sign in against the live backend (`Safar_Backend`) to load incoming driver queue requests.
            </div>
          )}

          {driverReqError && (
            <div className="alert-blocked" style={{ margin: '14px 20px' }} role="alert">
              <span>{driverReqError}</span>
            </div>
          )}

          {driverReqLoading ? (
            <div style={{ padding: '24px 20px', fontSize: '0.84rem', color: '#64748b' }}>
              Loading driver queue requests…
            </div>
          ) : (
            <div tabIndex={0} role="region" aria-label="Driver Queue Requests" className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Route</th>
                    <th>Driver</th>
                    <th>Vehicle</th>
                    <th>Waiting Seats</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {driverRequests.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', color: '#64748b', padding: '28px 18px' }}>
                        No driver queue requests found for your station.
                      </td>
                    </tr>
                  ) : (
                    driverRequests.map((req) => (
                      <tr key={req.id}>
                        <td>
                          <div className="cell-primary">
                            {req.origin} → {req.destination}
                          </div>
                          <div className="cell-sub mono">
                            {new Date(req.plannedDeparture).toLocaleString()}
                          </div>
                        </td>
                        <td>
                          <div className="cell-primary">{req.driver.name}</div>
                          <div className="cell-sub mono">{req.driver.phone}</div>
                        </td>
                        <td>
                          <div className="mono" style={{ fontWeight: 600 }}>{req.plateNo}</div>
                          <div className="cell-sub">{req.seatCapacity} seats</div>
                        </td>
                        <td className="tabular">
                          {req.waitingSeatsNow} waiting ({req.approvedSeats} approved)
                        </td>
                        <td>
                          <span
                            className={`badge ${
                              req.status === 'Approved'
                                ? 'badge-approved'
                                : req.status === 'Rejected'
                                  ? 'badge-flagged'
                                  : req.status === 'Pending'
                                    ? 'badge-pending'
                                    : 'badge-expired'
                            }`}
                          >
                            {req.status}
                          </span>
                        </td>
                        <td>
                          {req.status === 'Pending' ? (
                            <div className="action-group">
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() => void handleApproveDriverRequest(req)}
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                onClick={() => {
                                  setRejectingRequest(req);
                                  setRejectReason('');
                                }}
                              >
                                Reject
                              </button>
                            </div>
                          ) : (
                            <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                              {req.rejectionReason ?? req.tripId ?? 'Processed'}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {assigningEntry && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="assign-queue-title">
          <div className="modal-card modal-md">
            <div className="modal-header">
              <h2 id="assign-queue-title" className="modal-title">Assign Queued Passenger to Trip</h2>
              <button
                type="button"
                className="modal-close"
                onClick={() => setAssigningEntry(null)}
                aria-label="Close"
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <p className="page-subtitle" style={{ marginBottom: 14 }}>
                {assigningEntry.passengerName} &bull; {assigningEntry.seatsRequested} seat(s) &bull;{' '}
                {assigningEntry.route}
              </p>
              {availableTripsForAssign.length === 0 ? (
                <div className="alert-blocked">
                  <span>
                    No available trip currently has {assigningEntry.seatsRequested} open seat(s). Leave this passenger waiting until a vehicle is dispatched.
                  </span>
                </div>
              ) : (
                <div className="form-group">
                  <label htmlFor="assign-trip-select">Select Available Trip</label>
                  <select
                    id="assign-trip-select"
                    value={targetTripId || availableTripsForAssign[0]?.id || ''}
                    onChange={(e) => setTargetTripId(e.target.value)}
                  >
                    {availableTripsForAssign.map((tr) => (
                      <option key={tr.id} value={tr.id}>
                        {tr.route} ({tr.plannedDeparture}) — {tr.plateNo} ({tr.capacity - tr.bookedSeats} open)
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-outline" onClick={() => setAssigningEntry(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={availableTripsForAssign.length === 0}
                onClick={() => {
                  const chosen = targetTripId || availableTripsForAssign[0]?.id;
                  if (chosen) {
                    onAssignEntry(assigningEntry.id, chosen);
                    setNotice(`Assigned ${assigningEntry.passengerName} to trip ${chosen}.`);
                  }
                  setAssigningEntry(null);
                }}
              >
                Confirm Assignment
              </button>
            </div>
          </div>
        </div>
      )}

      {rejectingRequest && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="reject-driver-req-title">
          <div className="modal-card modal-md">
            <div className="modal-header">
              <h2 id="reject-driver-req-title" className="modal-title">Reject Driver Queue Request</h2>
              <button
                type="button"
                className="modal-close"
                onClick={() => setRejectingRequest(null)}
                aria-label="Close"
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label htmlFor="driver-req-reason">Rejection Reason (Required)</label>
                <textarea
                  id="driver-req-reason"
                  rows={3}
                  required
                  placeholder="Enter reason for rejecting this driver's queue request..."
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-outline" onClick={() => setRejectingRequest(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger-solid"
                disabled={rejectReason.trim().length < 2}
                onClick={() => void handleConfirmRejectDriverRequest()}
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
