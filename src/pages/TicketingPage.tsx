import { useMemo, useState, type FormEvent } from 'react';
import { getSeatsForTrip } from '../api/reservations.api';
import type { TripRecord } from '../types';

interface TicketingPageProps {
  trips: TripRecord[];
  onBookWalkIn: (tripId: string, seatNo: number, passengerName: string) => void;
}

export function TicketingPage({ trips, onBookWalkIn }: TicketingPageProps) {
  const activeTrips = trips.filter((t) => t.status === 'Boarding' || t.status === 'Announced');
  const [selectedTripId, setSelectedTripId] = useState(activeTrips[0]?.id ?? '');
  const [selectedSeat, setSelectedSeat] = useState<number | null>(null);
  const [passengerName, setPassengerName] = useState('');
  const [phone, setPhone] = useState('');
  const [lastBookingCode, setLastBookingCode] = useState<string | null>(null);

  const selectedTrip = activeTrips.find((t) => t.id === selectedTripId) ?? activeTrips[0];
  const seats = useMemo(
    () => (selectedTrip ? getSeatsForTrip(selectedTrip.capacity, selectedTrip.bookedSeats) : []),
    [selectedTrip]
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedTrip || !selectedSeat) return;
    onBookWalkIn(selectedTrip.id, selectedSeat, passengerName);
    setLastBookingCode(`WLK-${selectedTrip.id.slice(-3)}-S${selectedSeat}`);
    setSelectedSeat(null);
    setPassengerName('');
    setPhone('');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Walk-in Counter Ticketing</h1>
          <p className="page-subtitle">Operator Cash booking for walk-in passengers at the terminal</p>
        </div>
      </div>

      {lastBookingCode && (
        <div className="card" style={{ borderColor: '#86EFAC', background: '#DCFCE7', marginBottom: 16 }}>
          <strong>Ticket Issued:</strong> Booking Code <span className="mono">{lastBookingCode}</span> (Operator Cash)
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
        <div className="card">
          <h2 style={{ fontSize: '1rem', marginBottom: 12 }}>1. Select Trip &amp; Seat</h2>
          <div className="form-group">
            <label htmlFor="walkin-trip">Active Trip</label>
            <select
              id="walkin-trip"
              value={selectedTrip?.id ?? ''}
              onChange={(e) => {
                setSelectedTripId(e.target.value);
                setSelectedSeat(null);
              }}
            >
              {activeTrips.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.route} ({t.plannedDeparture}) — {t.fareEtb} ETB
                </option>
              ))}
            </select>
          </div>
          <div className="seat-grid" role="group" aria-label="Seat map">
            {seats.map((seat) => {
              const isSelected = selectedSeat === seat.seatNo;
              const cls =
                seat.status === 'Occupied'
                  ? 'seat-btn occupied'
                  : seat.status === 'Locked'
                    ? 'seat-btn locked'
                    : isSelected
                      ? 'seat-btn selected'
                      : 'seat-btn';
              return (
                <button
                  key={seat.seatNo}
                  type="button"
                  className={cls}
                  disabled={seat.status !== 'Free'}
                  onClick={() => setSelectedSeat(seat.seatNo)}
                >
                  S{seat.seatNo}
                </button>
              );
            })}
          </div>
        </div>

        <form className="card" onSubmit={handleSubmit}>
          <h2 style={{ fontSize: '1rem', marginBottom: 12 }}>2. Passenger &amp; Cash Collection</h2>
          <div className="form-group">
            <label htmlFor="p-name">Passenger Full Name</label>
            <input
              id="p-name"
              required
              placeholder="e.g., Selamawit Girma"
              value={passengerName}
              onChange={(e) => setPassengerName(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="p-phone">Phone (+251...)</label>
            <input
              id="p-phone"
              type="tel"
              required
              placeholder="+251911000000"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <p style={{ fontSize: '0.88rem', marginBottom: 14 }}>
            Selected Seat: <strong>{selectedSeat ? `Seat #${selectedSeat}` : 'None'}</strong> &bull; Fare:{' '}
            <strong className="tabular">{selectedTrip?.fareEtb ?? 0} ETB</strong>
          </p>
          <button type="submit" className="btn btn-amber" disabled={!selectedSeat}>
            Confirm Walk-in &amp; Collect Cash
          </button>
        </form>
      </div>
    </div>
  );
}
