import { useState } from 'react';
import type { TripRecord } from '../types';
import { BanIcon } from './Icons';

interface RejectDepartureModalProps {
  trip: TripRecord;
  failedItems: string[];
  onClose: () => void;
  onConfirmReject: (tripId: string, reason: string, moveToQueue: boolean) => void;
}

export function RejectDepartureModal({
  trip,
  failedItems,
  onClose,
  onConfirmReject,
}: RejectDepartureModalProps) {
  const [reason, setReason] = useState(trip.rejectionReason ?? '');
  const [moveToQueue, setMoveToQueue] = useState(trip.bookedSeats > 0);

  const canSubmit = reason.trim().length > 3;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="reject-modal-title">
      <div className="modal-card modal-md">
        <div className="modal-header">
          <div>
            <div style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.06em', color: '#64748b' }}>
              MANUAL DISPATCH FLAG / REJECTION
            </div>
            <h2 id="reject-modal-title" className="modal-title">
              Flag or Cancel Departure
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
              <div className="meta-label">Booked Seats</div>
              <div className="meta-value tabular">{trip.bookedSeats} passengers</div>
            </div>
          </div>

          {failedItems.length > 0 && (
            <div className="alert-blocked">
              <BanIcon size={17} />
              <div>
                <strong>Reported Issue(s)</strong>
                <div>{failedItems.join(', ')}</div>
              </div>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="reject-reason-input">Reason for Flagging / Cancellation (Required)</label>
            <textarea
              id="reject-reason-input"
              rows={3}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Enter manual reason (e.g., driver cancelled, vehicle mechanical issue)..."
            />
          </div>

          {trip.bookedSeats > 0 && (
            <label className="checklist-item" style={{ marginBottom: 0 }}>
              <span className="checklist-item-left">
                <input
                  type="checkbox"
                  checked={moveToQueue}
                  onChange={(e) => setMoveToQueue(e.target.checked)}
                />
                <span>
                  Transfer <strong>{trip.bookedSeats}</strong> booked passenger(s) to the{' '}
                  <strong>Seat Queue</strong> for reassignment
                </span>
              </span>
            </label>
          )}
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger-solid"
            disabled={!canSubmit}
            onClick={() => onConfirmReject(trip.id, reason.trim(), moveToQueue)}
          >
            <BanIcon size={15} /> Confirm Flag &amp; Notify Driver
          </button>
        </div>
      </div>
    </div>
  );
}
