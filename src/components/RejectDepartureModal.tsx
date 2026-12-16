import { useState } from 'react';
import type { TripRecord } from '../types';
import { BanIcon } from './Icons';

interface RejectDepartureModalProps {
  trip: TripRecord;
  failedItems: string[];
  onClose: () => void;
  onConfirmReject: (tripId: string, reason: string) => void;
}

export function RejectDepartureModal({
  trip,
  failedItems,
  onClose,
  onConfirmReject,
}: RejectDepartureModalProps) {
  const [reason, setReason] = useState(
    trip.rejectionReason ?? 'Expired driving license and worn rear tires'
  );

  const canSubmit = reason.trim().length > 3;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="reject-modal-title">
      <div className="modal-card modal-md">
        <div className="modal-header">
          <div>
            <div style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.06em', color: '#64748b' }}>
              MERCATO DISPATCH INSPECTION
            </div>
            <h2 id="reject-modal-title" className="modal-title">
              Capability Check Failed — Reject Departure
            </h2>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close modal">
            ×
          </button>
        </div>

        <div className="modal-body">
          <div className="meta-box" style={{ gridTemplateColumns: '1.2fr 1fr 1fr' }}>
            <div>
              <div className="meta-label">Route</div>
              <div className="meta-value">
                {trip.route} &bull; {trip.plannedDeparture}
              </div>
            </div>
            <div>
              <div className="meta-label">Vehicle Plate</div>
              <div className="meta-value mono">{trip.plateNo}</div>
            </div>
            <div>
              <div className="meta-label">Driver NID</div>
              <div className="meta-value mono">{trip.driverNid}</div>
            </div>
          </div>

          <div className="alert-blocked">
            <BanIcon size={17} />
            <div>
              <strong>Departure Blocked</strong>
              <div>
                {trip.rejectionReason ??
                  `Driver license expired on ${trip.licenseExpiry} — Departure blocked`}
              </div>
            </div>
          </div>

          <div
            style={{
              border: '1px solid #e2e8f0',
              borderRadius: 10,
              padding: '12px 14px',
              marginBottom: 14,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <div>
                <div style={{ fontSize: '0.83rem', fontWeight: 700 }}>
                  {failedItems.length > 0 ? failedItems[0] : 'Brakes'}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                  Air pressure &amp; rear lining inspection
                </div>
              </div>
              <span className="badge badge-expired">Failed</span>
            </div>

            {!trip.licenseValid && (
              <div
                style={{
                  borderTop: '1px solid #eef2f6',
                  paddingTop: 10,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <div>
                  <div style={{ fontSize: '0.83rem', fontWeight: 700 }}>License Validity</div>
                  <div className="mono" style={{ fontSize: '0.74rem', color: '#64748b' }}>
                    {trip.licenseNo} &bull; Expired {trip.licenseExpiry}
                  </div>
                </div>
                <span className="badge badge-expired">Expired</span>
              </div>
            )}
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="reject-reason-input">Rejection Reason (Required)</label>
            <textarea
              id="reject-reason-input"
              rows={3}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain why departure is blocked..."
            />
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger-solid"
            disabled={!canSubmit}
            onClick={() => onConfirmReject(trip.id, reason.trim())}
          >
            <BanIcon size={15} /> Confirm Rejection &amp; Notify Driver
          </button>
        </div>
      </div>
    </div>
  );
}
