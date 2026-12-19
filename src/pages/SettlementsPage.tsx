import { useMemo, useState } from 'react';
import { CashIcon, PrinterIcon, ShieldCheckIcon } from '../components/Icons';
import { TRANSLATIONS } from '../i18n/translations';
import type { Language, TripRecord } from '../types';

interface SettlementsPageProps {
  trips: TripRecord[];
  operatorName: string;
  lang: Language;
  onSettleTrip: (tripId: string) => void;
}

type SettlementFilter = 'ALL' | 'Pending' | 'Settled';

const GATE_LEVY_ETB = 150;

export function SettlementsPage({ trips, operatorName, lang, onSettleTrip }: SettlementsPageProps) {
  const t = TRANSLATIONS[lang];
  const settleableTrips = useMemo(
    () => trips.filter((tr) => tr.status !== 'Flagged' && tr.status !== 'Rejected' && tr.settlementStatus),
    [trips]
  );

  const [filter, setFilter] = useState<SettlementFilter>('ALL');
  const [selectedTripId, setSelectedTripId] = useState<string>(settleableTrips[0]?.id ?? '');
  const [method, setMethod] = useState('Cash at Mercato Counter 01');

  const filteredQueue = useMemo(
    () =>
      settleableTrips.filter((tr) => (filter === 'ALL' ? true : tr.settlementStatus === filter)),
    [settleableTrips, filter]
  );

  const selectedTrip =
    filteredQueue.find((tr) => tr.id === selectedTripId) ??
    settleableTrips.find((tr) => tr.id === selectedTripId) ??
    settleableTrips[0];

  const stats = useMemo(() => {
    const gross = settleableTrips.reduce((sum, tr) => sum + tr.bookedSeats * tr.fareEtb, 0);
    const commission = Math.round(gross * 0.05);
    const settledCount = settleableTrips.filter((tr) => tr.settlementStatus === 'Settled').length;
    const pendingCount = settleableTrips.filter((tr) => tr.settlementStatus === 'Pending').length;
    return {
      gross,
      commission,
      net: gross - commission,
      settledCount,
      pendingCount,
    };
  }, [settleableTrips]);

  const appRevenue = selectedTrip ? selectedTrip.appBookings * selectedTrip.fareEtb : 0;
  const walkInRevenue = selectedTrip ? selectedTrip.walkInBookings * selectedTrip.fareEtb : 0;
  const grossTrip = appRevenue + walkInRevenue;
  const tripCommission = Math.round(grossTrip * 0.05);
  const netTripPayout = Math.max(0, grossTrip - tripCommission - GATE_LEVY_ETB);

  const handleSettleNext = () => {
    const pending = settleableTrips.find((tr) => tr.settlementStatus === 'Pending');
    if (pending) {
      onSettleTrip(pending.id);
      setSelectedTripId(pending.id);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t.settlements.title}</h1>
          <p className="page-subtitle">{t.settlements.subtitle}</p>
        </div>
        <div className="action-group">
          <span className="badge badge-approved">{stats.settledCount} Settled</span>
          <span className="badge badge-pending">{stats.pendingCount} Pending Payout</span>
        </div>
      </div>

      <div className="split-grid-settlements">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="kpi-grid" style={{ marginBottom: 0 }}>
            <div className="card">
              <div className="kpi-label">{t.settlements.grossFares}</div>
              <div className="kpi-value" style={{ fontSize: '1.35rem' }}>
                {stats.gross.toLocaleString()} ETB
              </div>
              <div className="kpi-meta">App + Walk-in</div>
            </div>
            <div className="card">
              <div className="kpi-label">{t.settlements.commission}</div>
              <div className="kpi-value" style={{ fontSize: '1.35rem' }}>
                {stats.commission.toLocaleString()} ETB
              </div>
              <div className="kpi-meta">5% station fee</div>
            </div>
            <div className="card">
              <div className="kpi-label">{t.settlements.netPayouts}</div>
              <div className="kpi-value" style={{ fontSize: '1.35rem', color: '#0f5c53' }}>
                {stats.net.toLocaleString()} ETB
              </div>
              <div className="kpi-meta">Mercato shift total</div>
            </div>
          </div>

          <section className="table-card">
            <div className="table-card-header">
              <div>
                <h2 className="table-card-title">{t.settlements.queueTitle}</h2>
                <p className="table-card-subtitle">
                  Select a verified driver and departure to inspect or settle fares.
                </p>
              </div>
              <div className="pill-tabs" role="tablist" aria-label="Filter settlements">
                {(['ALL', 'Pending', 'Settled'] as SettlementFilter[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={filter === key}
                    className={`pill-tab${filter === key ? ' active' : ''}`}
                    onClick={() => setFilter(key)}
                  >
                    {key === 'ALL' ? 'All' : key}
                  </button>
                ))}
              </div>
            </div>

            <div tabIndex={0} role="region" aria-label={t.settlements.queueTitle} className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Driver &amp; NID</th>
                    <th>Trip &amp; Plate</th>
                    <th>Gross</th>
                    <th>Net Payout</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredQueue.map((tr) => {
                    const g = tr.bookedSeats * tr.fareEtb;
                    const n = g - Math.round(g * 0.05) - GATE_LEVY_ETB;
                    const isSelected = selectedTrip?.id === tr.id;
                    return (
                      <tr
                        key={tr.id}
                        className={isSelected ? 'row-selected' : undefined}
                        style={{ cursor: 'pointer' }}
                        onClick={() => setSelectedTripId(tr.id)}
                      >
                        <td>
                          <div className="cell-primary">{tr.driverName}</div>
                          <div className="cell-sub mono">{tr.driverNid}</div>
                        </td>
                        <td>
                          <div className="cell-primary">
                            {tr.route} &bull; {tr.plannedDeparture}
                          </div>
                          <div className="cell-sub mono">{tr.plateNo}</div>
                        </td>
                        <td className="tabular">{g.toLocaleString()} ETB</td>
                        <td className="tabular" style={{ fontWeight: 700, color: '#0f5c53' }}>
                          {n.toLocaleString()} ETB
                        </td>
                        <td>
                          <span className={`badge badge-${(tr.settlementStatus ?? 'Pending').toLowerCase()}`}>
                            {tr.settlementStatus}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {selectedTrip && (
          <aside className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
              <div>
                <div className="meta-label">{t.settlements.voucherTitle}</div>
                <h2 className="mono" style={{ fontSize: '0.98rem', fontWeight: 800, marginTop: 2 }}>
                  {selectedTrip.settlementVoucher ?? 'STL-2026-0092'} &bull; {selectedTrip.driverName}
                </h2>
              </div>
              <span className={`badge badge-${(selectedTrip.settlementStatus ?? 'Pending').toLowerCase()}`}>
                {selectedTrip.settlementStatus}
              </span>
            </div>

            <div className="meta-box" style={{ marginTop: 14, marginBottom: 0 }}>
              <div>
                <div className="meta-label">Driver NID (FAN)</div>
                <div className="meta-value mono">{selectedTrip.driverNid}</div>
              </div>
              <div>
                <div className="meta-label">Vehicle Plate</div>
                <div className="meta-value mono">{selectedTrip.plateNo}</div>
              </div>
              <div>
                <div className="meta-label">Route &amp; Bay</div>
                <div className="meta-value">
                  {selectedTrip.route} ({selectedTrip.bay})
                </div>
              </div>
              <div>
                <div className="meta-label">Seats Manifest</div>
                <div className="meta-value tabular">
                  {selectedTrip.bookedSeats} / {selectedTrip.capacity} Sold
                </div>
              </div>
            </div>

            <div className="voucher-breakdown">
              <div className="summary-row">
                <span style={{ color: '#526071' }}>
                  App Bookings ({selectedTrip.appBookings} &times; {selectedTrip.fareEtb} ETB)
                </span>
                <span className="tabular">{appRevenue.toLocaleString()} ETB</span>
              </div>
              <div className="summary-row">
                <span style={{ color: '#526071' }}>
                  Walk-in Cash ({selectedTrip.walkInBookings} &times; {selectedTrip.fareEtb} ETB)
                </span>
                <span className="tabular">{walkInRevenue.toLocaleString()} ETB</span>
              </div>
              <div className="summary-row" style={{ fontWeight: 700, paddingTop: 6, borderTop: '1px solid #e2e8f0' }}>
                <span>Gross Trip Revenue</span>
                <span className="tabular">{grossTrip.toLocaleString()} ETB</span>
              </div>
              <div className="summary-row">
                <span style={{ color: '#526071' }}>Terminal Commission (5%)</span>
                <span className="tabular" style={{ color: '#b91c1c' }}>
                  -{tripCommission.toLocaleString()} ETB
                </span>
              </div>
              <div className="summary-row">
                <span style={{ color: '#526071' }}>Gate &amp; Dispatch Levy</span>
                <span className="tabular" style={{ color: '#b91c1c' }}>
                  -{GATE_LEVY_ETB} ETB
                </span>
              </div>
              <div className="summary-total">
                <span>Net Driver Payout</span>
                <span className="amount tabular">{netTripPayout.toLocaleString()} ETB</span>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="disburse-method">Disbursement Method</label>
              <select
                id="disburse-method"
                value={method}
                onChange={(e) => setMethod(e.target.value)}
              >
                <option>Cash at Mercato Counter 01</option>
                <option>Telebirr Commercial Settlement</option>
                <option>CBE Birr Direct Transfer</option>
              </select>
            </div>

            {selectedTrip.settlementStatus === 'Settled' && (
              <div className="settled-banner">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <ShieldCheckIcon size={15} />
                  Settled &bull; {selectedTrip.settledAt ?? 'Just now'} by {selectedTrip.settledBy ?? operatorName}
                </span>
                <span className="mono">{selectedTrip.settlementVoucher}</span>
              </div>
            )}

            <div className="form-grid-2 no-print" style={{ marginTop: 12 }}>
              <button type="button" className="btn btn-outline" onClick={() => window.print()}>
                <PrinterIcon size={15} /> {t.settlements.printReceipt}
              </button>
              {selectedTrip.settlementStatus === 'Pending' ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => onSettleTrip(selectedTrip.id)}
                >
                  <CashIcon size={15} /> Settle This Trip
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={stats.pendingCount === 0}
                  onClick={handleSettleNext}
                >
                  <CashIcon size={15} /> {t.settlements.settleNext}
                </button>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
