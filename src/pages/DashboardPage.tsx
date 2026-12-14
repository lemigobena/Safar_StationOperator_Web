import { Link } from 'react-router-dom';
import { BusIcon, CashIcon, ClipboardCheckIcon } from '../components/Icons';
import { TRANSLATIONS } from '../i18n/translations';
import type { Language, TripRecord } from '../types';

interface DashboardPageProps {
  trips: TripRecord[];
  lang: Language;
}

export function DashboardPage({ trips, lang }: DashboardPageProps) {
  const t = TRANSLATIONS[lang];
  const pendingCount = trips.filter((tr) => tr.status === 'Pending' || tr.status === 'Announced').length;
  const scheduledTotal = Math.max(18, trips.length);
  const dailyRevenue = trips
    .filter((tr) => tr.settlementStatus === 'Settled')
    .reduce((sum, tr) => sum + tr.bookedSeats * tr.fareEtb, 0);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t.dashboard.title}</h1>
          <p className="page-subtitle">{t.dashboard.subtitle}</p>
        </div>
        <div className="shift-pill mono">{t.dashboard.shiftLabel}</div>
      </div>

      <div className="kpi-grid">
        <div className="card kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">{t.dashboard.departures}</span>
            <span className="kpi-icon-teal"><BusIcon size={18} /></span>
          </div>
          <div className="kpi-bottom">
            <span className="kpi-value">{scheduledTotal}</span>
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
          <span className="table-card-count">
            Showing {trips.length} of {scheduledTotal} trips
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
              {trips.map((trip) => {
                const isDeparted = trip.status === 'Departed';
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
                        <Link to={`/trips?trip=${trip.id}`} className="btn btn-outline btn-sm" style={{ textDecoration: 'none' }}>
                          {t.dashboard.aprCheck}
                        </Link>
                        {isDeparted ? (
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
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
