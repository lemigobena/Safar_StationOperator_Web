import { useRef, useState } from 'react';
import type { TripRecord } from '../types';

interface TripsPageProps {
  trips: TripRecord[];
  onApprove: (tripId: string, passed: boolean, reason?: string) => void;
}

export function TripsPage({ trips, onApprove }: TripsPageProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selectedTrip, setSelectedTrip] = useState<TripRecord | null>(null);
  const [capabilityPassed, setCapabilityPassed] = useState(true);
  const [reason, setReason] = useState('');

  const openCheckModal = (trip: TripRecord) => {
    setSelectedTrip(trip);
    setCapabilityPassed(true);
    setReason('');
    dialogRef.current?.showModal();
  };

  const handleConfirm = () => {
    if (selectedTrip) {
      onApprove(selectedTrip.id, capabilityPassed, reason);
    }
    dialogRef.current?.close();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Trips &amp; Departure Approvals</h1>
          <p className="page-subtitle">Perform manual car capability check and issue APR-2026 codes</p>
        </div>
      </div>

      <div tabIndex={0} role="region" aria-labelledby="trips-cap" className="table-wrapper">
        <table>
          <caption id="trips-cap" style={{ textAlign: 'left', padding: '12px 14px', fontWeight: 700 }}>
            Digital Departure Records
          </caption>
          <thead>
            <tr>
              <th>Trip</th>
              <th>Route &amp; Time</th>
              <th>Vehicle</th>
              <th>Fare</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {trips.map((trip) => (
              <tr key={trip.id}>
                <td className="mono">{trip.id}</td>
                <td>
                  <strong>{trip.route}</strong>
                  <div style={{ fontSize: '0.8rem', color: '#475569' }}>Departs {trip.plannedDeparture}</div>
                </td>
                <td>{trip.driverName} &bull; <span className="mono">{trip.plateNo}</span></td>
                <td className="tabular">{trip.fareEtb} ETB</td>
                <td>
                  <span className={`badge badge-${trip.status.toLowerCase()}`}>{trip.status}</span>
                  {trip.approvalCode && (
                    <div className="mono" style={{ fontSize: '0.75rem', marginTop: 3 }}>{trip.approvalCode}</div>
                  )}
                </td>
                <td>
                  {trip.status === 'Boarding' || trip.status === 'Announced' ? (
                    <button type="button" className="btn btn-primary" onClick={() => openCheckModal(trip)}>
                      Capability Check
                    </button>
                  ) : (
                    <span style={{ color: '#64748B', fontSize: '0.82rem' }}>Processed</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <dialog ref={dialogRef} aria-labelledby="approval-dialog-title">
        <h1 id="approval-dialog-title" style={{ fontSize: '1.15rem', marginBottom: 8 }}>
          Manual Car Capability Check
        </h1>
        {selectedTrip && (
          <p style={{ fontSize: '0.88rem', color: '#475569', marginBottom: 14 }}>
            {selectedTrip.route} &bull; Plate <span className="mono">{selectedTrip.plateNo}</span> &bull; NID{' '}
            <span className="mono">{selectedTrip.driverNid}</span>
          </p>
        )}
        <div className="form-group">
          <label htmlFor="cap-select">Inspection Result</label>
          <select
            id="cap-select"
            value={capabilityPassed ? 'pass' : 'fail'}
            onChange={(e) => setCapabilityPassed(e.target.value === 'pass')}
          >
            <option value="pass">Passed — Tires, Brakes, Lights &amp; Permit Valid</option>
            <option value="fail">Failed — Reject Departure</option>
          </select>
        </div>
        {!capabilityPassed && (
          <div className="form-group">
            <label htmlFor="reject-reason">Rejection Reason</label>
            <input
              id="reject-reason"
              type="text"
              required
              placeholder="e.g., Worn rear tires / expired permit"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
          <button type="button" className="btn btn-outline" onClick={() => dialogRef.current?.close()}>
            Cancel
          </button>
          <button type="button" className="btn btn-primary" onClick={handleConfirm}>
            {capabilityPassed ? 'Approve & Issue APR Code' : 'Reject Departure'}
          </button>
        </div>
      </dialog>
    </div>
  );
}
