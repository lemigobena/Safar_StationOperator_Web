import { useState } from 'react';
import type { IssuedTicket } from '../types';
import { PrinterIcon, QrPlaceholder } from './Icons';

interface TicketReceiptViewProps {
  ticket: IssuedTicket;
  recentTickets: IssuedTicket[];
  onBack: () => void;
}

export function TicketReceiptView({ ticket, recentTickets, onBack }: TicketReceiptViewProps) {
  const [smsSent, setSmsSent] = useState(false);

  return (
    <div>
      <div className="page-header no-print">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={onBack}>
            ← Back to Seat Grid
          </button>
          <div>
            <h1 className="page-title">Walk-in Ticket Issued</h1>
            <p className="page-subtitle">
              Cash collected at Mercato Counter 01 &bull; Hand thermal boarding pass to passenger.
            </p>
          </div>
        </div>
        <span className="badge badge-approved">Paid &bull; Operator Cash</span>
      </div>

      <div className="receipt-grid">
        <section className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <img
                src="/safar-logo-horizontal-light.svg"
                alt="Safar"
                style={{ height: 32, width: 'auto', display: 'block', flexShrink: 0 }}
              />
              <div>
                <div style={{ fontSize: '0.69rem', fontWeight: 700, letterSpacing: '0.05em', color: '#64748b' }}>
                  SAFAR INTERCITY BOARDING PASS
                </div>
                <div className="mono" style={{ fontSize: '1.05rem', fontWeight: 800 }}>
                  {ticket.ticketNo}
                </div>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.05em', color: '#64748b' }}>
                APR CLEARANCE
              </div>
              <div className="mono" style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f5c53' }}>
                {ticket.approvalCode}
              </div>
            </div>
          </div>

          <div className="boarding-pass-route">
            <div>
              <div className="meta-label">Origin</div>
              <div style={{ fontSize: '1.02rem', fontWeight: 800 }}>{ticket.origin}</div>
              <div className="cell-sub">Mercato Terminal &bull; {ticket.terminalBay}</div>
            </div>
            <div style={{ textAlign: 'center', color: '#526071' }}>
              <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>→</div>
              <div className="mono" style={{ fontSize: '0.75rem' }}>
                {ticket.departureTime} EAT
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="meta-label">Destination</div>
              <div style={{ fontSize: '1.02rem', fontWeight: 800 }}>{ticket.destination}</div>
              <div className="cell-sub">Central Bus Station</div>
            </div>
          </div>

          <div className="boarding-info-grid">
            <div className="boarding-info-box">
              <div className="meta-label">Passenger Name</div>
              <div className="meta-value">{ticket.passengerName}</div>
            </div>
            <div className="boarding-info-box">
              <div className="meta-label">Passenger Phone</div>
              <div className="meta-value mono">{ticket.passengerPhone}</div>
            </div>
            <div className="boarding-info-box">
              <div className="meta-label">Assigned Seats</div>
              <div className="meta-value mono" style={{ color: '#0f5c53' }}>
                {ticket.seats.join(', ')}
              </div>
            </div>
            <div className="boarding-info-box">
              <div className="meta-label">Vehicle Plate</div>
              <div className="meta-value mono">{ticket.plateNo}</div>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 12,
              paddingTop: 12,
              borderTop: '1px solid #eef2f6',
            }}
          >
            <div>
              <div className="meta-label">Total Cash Paid</div>
              <div className="tabular" style={{ fontSize: '1.45rem', fontWeight: 800 }}>
                {ticket.totalEtb.toLocaleString()} ETB
              </div>
            </div>
            <div className="action-group no-print">
              <button type="button" className="btn btn-outline" onClick={() => setSmsSent(true)}>
                Send SMS Copy
              </button>
              <button type="button" className="btn btn-primary" onClick={() => window.print()}>
                <PrinterIcon size={15} /> Print Thermal Ticket
              </button>
            </div>
          </div>

          {smsSent && (
            <div className="toast-inline no-print" role="status">
              SMS boarding pass copy queued to {ticket.passengerPhone}.
            </div>
          )}
        </section>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <section className="card">
            <h2 style={{ fontSize: '0.94rem', fontWeight: 800, marginBottom: 12 }}>
              Gate &amp; Boarding Verification
            </h2>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
                padding: 14,
                borderRadius: 10,
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
              }}
            >
              <div>
                <div className="meta-label">QR Check-in Code</div>
                <div className="mono" style={{ fontSize: '0.94rem', fontWeight: 800, marginTop: 3 }}>
                  {ticket.qrCode}
                </div>
                <div className="cell-sub">Scan at {ticket.terminalBay} gate before departure</div>
              </div>
              <QrPlaceholder size={56} />
            </div>
          </section>

          <section className="card no-print">
            <h2 style={{ fontSize: '0.94rem', fontWeight: 800, marginBottom: 10 }}>
              Recent Counter Tickets
            </h2>
            {recentTickets.length === 0 ? (
              <p style={{ fontSize: '0.8rem', color: '#64748b' }}>
                No tickets issued yet in this shift.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {recentTickets.map((item) => (
                  <div
                    key={item.ticketNo}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingBottom: 10,
                      borderBottom: '1px solid #eef2f6',
                      fontSize: '0.8rem',
                    }}
                  >
                    <div>
                      <div className="mono" style={{ fontWeight: 700 }}>{item.ticketNo}</div>
                      <div className="cell-sub">
                        Seat {item.seats.join(', ')} &bull; {item.origin.split(' ')[0]}–{item.destination}
                      </div>
                    </div>
                    <strong className="tabular">{item.totalEtb.toLocaleString()} ETB</strong>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
