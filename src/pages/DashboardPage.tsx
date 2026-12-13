import { Link } from 'react-router-dom';
import type { TripRecord } from '../types';

interface DashboardPageProps {
  trips: TripRecord[];
}

export function DashboardPage({ trips }: DashboardPageProps) {
  const pendingCount = trips.filter((t) => t.status === 'Boarding' || t.status === 'Announced').length;
  const approvedCount = trips.filter((t) => t.status === 'Approved').length;
  const totalBooked = trips.reduce((sum, t) => sum + t.bookedSeats, 0);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Terminal Operations Overview</h1>
          <p className="page-subtitle">Live Digital Departure Records and counter status</p>
        </div>
        <Link to="/ticketing" className="btn btn-amber" style={{ textDecoration: 'none' }}>
          + Walk-in Ticket
        </Link>
      </div>

      <div className="kpi-grid">
        <div className="card">
          <div className="kpi-label">Active Trips Today</div>
          <div className="kpi-value">{trips.length}</div>
        </div>
        <div className="card">
          <div className="kpi-label">Pending Car Capability Check</div>
          <div className="kpi-value">{pendingCount}</div>
        </div>
        <div className="card">
          <div className="kpi-label">Approved for Departure</div>
          <div className="kpi-value">{approvedCount}</div>
        </div>
        <div className="card">
          <div className="kpi-label">Total Booked Seats</div>
          <div className="kpi-value">{totalBooked}</div>
        </div>
      </div>

      <div tabIndex={0} role="region" aria-labelledby="dash-trips-cap" className="table-wrapper">
        <table>
          <caption id="dash-trips-cap" style={{ textAlign: 'left', padding: '12px 14px', fontWeight: 700 }}>
            Today&apos;s Departure Queue
          </caption>
          <thead>
            <tr>
              <th>Trip ID</th>
              <th>Route</th>
              <th>Driver (NID)</th>
              <th>Plate</th>
              <th>Seats</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {trips.map((trip) => (
              <tr key={trip.id}>
                <td className="mono">{trip.id}</td>
                <td><strong>{trip.route}</strong></td>
                <td>{trip.driverName} <span className="mono">({trip.driverNid})</span></td>
                <td className="mono">{trip.plateNo}</td>
                <td className="tabular">{trip.bookedSeats}/{trip.capacity}</td>
                <td>
                  <span className={`badge badge-${trip.status.toLowerCase()}`}>{trip.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
