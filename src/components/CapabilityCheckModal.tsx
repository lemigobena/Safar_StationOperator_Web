import { useMemo, useState } from 'react';
import type { TripRecord } from '../types';
import { BanIcon, PrinterIcon, QrPlaceholder, ShieldCheckIcon } from './Icons';

interface CapabilityCheckModalProps {
  trip: TripRecord;
  operatorName: string;
  onClose: () => void;
  onApprove: (tripId: string, approvalCode: string) => void;
  onMarkDeparted?: (tripId: string) => void;
  onOpenReject: (failedItems: string[]) => void;
}

const CHECK_ITEMS = [
  { id: 'tires', label: 'Tires — Tread depth & spare wheel verified', passText: 'Pass' },
  { id: 'brakes', label: 'Brakes — Air pressure & handbrake hold', passText: 'Pass' },
  { id: 'lights', label: 'Lights — Headlamps, brake & hazard indicators', passText: 'Pass' },
  { id: 'safety', label: 'Safety Kit — Fire extinguisher & first-aid box', passText: 'Pass' },
  { id: 'capacity', label: 'Capacity 4–65 — Seat configuration verified', passText: 'Verified' },
];

export function CapabilityCheckModal({
  trip,
  operatorName,
  onClose,
  onApprove,
  onMarkDeparted,
  onOpenReject,
}: CapabilityCheckModalProps) {
  const [checks, setChecks] = useState<Record<string, boolean>>({
    tires: true,
    brakes: true,
    lights: true,
    safety: true,
    capacity: true,
  });

  const previewCode = useMemo(
    () => trip.approvalCode ?? `APR-2026-${String(419 + Number(trip.id.slice(-2) || 0)).padStart(4, '0')}`,
    [trip]
  );

  const verifiedCount = Object.values(checks).filter(Boolean).length;
  const allPassed = verifiedCount === CHECK_ITEMS.length && trip.licenseValid;
  const isReadOnly = trip.status === 'Approved' || trip.status === 'Boarding' || trip.status === 'Departed';

  const handleToggle = (id: string) => {
    if (isReadOnly) return;
    setChecks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleRejectClick = () => {
    const failed = CHECK_ITEMS.filter((item) => !checks[item.id]).map((item) => item.label);
    onOpenReject(failed);
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="apr-modal-title">
      <div className="modal-card modal-lg">
        <div className="modal-header">
          <div className="modal-header-left">
            <span className={`badge badge-${trip.status.toLowerCase()}`}>
              {isReadOnly ? trip.status : 'Pending APR'}
            </span>
            <h2 id="apr-modal-title" className="modal-title">
              Capability Check &amp; Departure Approval
            </h2>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close modal">
            ×
          </button>
        </div>

        <div className="modal-body">
          <div className="apr-modal-grid">
            <div>
              <div className="meta-box">
                <div>
                  <div className="meta-label">Route &amp; Departure</div>
                  <div className="meta-value">
                    {trip.route} ({trip.plannedDeparture})
                  </div>
                </div>
                <div>
                  <div className="meta-label">Vehicle Plate</div>
                  <div className="meta-value mono">{trip.plateNo}</div>
                </div>
                <div>
                  <div className="meta-label">Driver NID (FAN)</div>
                  <div className="meta-value mono">{trip.driverNid}</div>
                </div>
                <div>
                  <div className="meta-label">License &amp; Permit Validity</div>
                  <div style={{ marginTop: 4 }}>
                    <span className={`badge ${trip.licenseValid ? 'badge-approved' : 'badge-flagged'}`}>
                      {trip.licenseValid ? `Valid through ${trip.licenseExpiry}` : `Expired ${trip.licenseExpiry}`}
                    </span>
                  </div>
                </div>
              </div>

              <div className="checklist-header">
                <span>Manual Car Capability Check</span>
                <span className="tabular" style={{ color: allPassed ? '#0f5c53' : '#b91c1c' }}>
                  {verifiedCount} / {CHECK_ITEMS.length} Verified
                </span>
              </div>

              {CHECK_ITEMS.map((item) => {
                const checked = checks[item.id];
                return (
                  <label key={item.id} className="checklist-item">
                    <span className="checklist-item-left">
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={isReadOnly}
                        onChange={() => handleToggle(item.id)}
                      />
                      <span>{item.label}</span>
                    </span>
                    <span
                      style={{
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        color: checked ? '#0f5c53' : '#b91c1c',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {checked ? (item.id === 'capacity' ? `${trip.capacity} Seats` : item.passText) : 'Fail'}
                    </span>
                  </label>
                );
              })}
            </div>

            <div>
              <div style={{ fontSize: '0.84rem', fontWeight: 700, marginBottom: 10 }}>
                Printable Approval Slip Preview
              </div>
              <div className="slip-preview">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.06em', color: '#64748b' }}>
                    SAFAR DISPATCH CLEARANCE
                  </span>
                  <QrPlaceholder size={28} />
                </div>

                <div className="slip-code-box">
                  <div style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.05em', color: '#64748b' }}>
                    APPROVAL CODE
                  </div>
                  <div className="slip-code-value mono">{previewCode}</div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div className="slip-row">
                    <span>Station</span>
                    <strong>Mercato Terminal</strong>
                  </div>
                  <div className="slip-row">
                    <span>Route</span>
                    <strong>{trip.route}</strong>
                  </div>
                  <div className="slip-row">
                    <span>Plate</span>
                    <strong className="mono">{trip.plateNo}</strong>
                  </div>
                  <div className="slip-row">
                    <span>Driver NID</span>
                    <strong className="mono">{trip.driverNid}</strong>
                  </div>
                  <div className="slip-row">
                    <span>Operator</span>
                    <strong>{operatorName}</strong>
                  </div>
                </div>

                <div
                  style={{
                    borderTop: '1px solid #eef2f6',
                    paddingTop: 10,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '0.75rem',
                    color: '#64748b',
                  }}
                >
                  <span>Thermal Print Ready</span>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm no-print"
                    onClick={() => window.print()}
                    title="Print approval slip"
                  >
                    <PrinterIcon size={14} /> Print
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="modal-footer no-print">
          {isReadOnly ? (
            <>
              <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                Cleared for boarding with code <span className="mono">{previewCode}</span>
              </span>
              <div className="action-group">
                {trip.status !== 'Departed' && onMarkDeparted && (
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => onMarkDeparted(trip.id)}
                  >
                    Mark as Departed
                  </button>
                )}
                <button type="button" className="btn btn-primary" onClick={onClose}>
                  Done
                </button>
              </div>
            </>
          ) : (
            <>
              <button type="button" className="btn btn-danger-solid" onClick={handleRejectClick}>
                <BanIcon size={15} /> Reject with Reason
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!allPassed}
                onClick={() => onApprove(trip.id, previewCode)}
              >
                <ShieldCheckIcon size={15} /> Approve Departure
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
