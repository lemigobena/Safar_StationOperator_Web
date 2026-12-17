import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { formatCountdown, getSeatsForTrip } from '../api/reservations.api';
import { SteeringIcon, TicketIcon } from '../components/Icons';
import { TRANSLATIONS } from '../i18n/translations';
import type { Language, TripRecord } from '../types';

interface TicketingPageProps {
  trips: TripRecord[];
  lang: Language;
  onBookWalkIn: (tripId: string, seatCount: number, passengerName: string) => void;
}

export function TicketingPage({ trips, lang, onBookWalkIn }: TicketingPageProps) {
  const t = TRANSLATIONS[lang];
  const activeTrips = useMemo(
    () => trips.filter((tr) => tr.status !== 'Departed' && tr.status !== 'Flagged' && tr.status !== 'Rejected'),
    [trips]
  );

  const [selectedTripId, setSelectedTripId] = useState(activeTrips[0]?.id ?? '');
  const [selectedSeats, setSelectedSeats] = useState<string[]>(['03A', '03B']);
  const [passengerName, setPassengerName] = useState('Mekdes Alemu');
  const [phone, setPhone] = useState('+251911842310');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [lastBookingCode, setLastBookingCode] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const selectedTrip = activeTrips.find((tr) => tr.id === selectedTripId) ?? activeTrips[0];

  const seats = useMemo(
    () => (selectedTrip ? getSeatsForTrip(selectedTrip.capacity, selectedTrip.bookedSeats) : []),
    [selectedTrip]
  );

  const rows = useMemo(() => {
    const grouped = new Map<number, typeof seats>();
    for (const seat of seats) {
      const list = grouped.get(seat.row) ?? [];
      list.push(seat);
      grouped.set(seat.row, list);
    }
    return Array.from(grouped.entries());
  }, [seats]);

  const toggleSeat = (label: string) => {
    setSelectedSeats((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label].sort()
    );
  };

  const lockCountdown = formatCountdown(Math.max(0, 582 - elapsedSeconds));
  const totalDue = selectedSeats.length * (selectedTrip?.fareEtb ?? 0);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedTrip || selectedSeats.length === 0) return;
    onBookWalkIn(selectedTrip.id, selectedSeats.length, passengerName);
    setLastBookingCode(`TKT-2026-${Math.floor(8840 + Math.random() * 100)}`);
    setSelectedSeats([]);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t.ticketing.title}</h1>
          <p className="page-subtitle">{t.ticketing.subtitle}</p>
        </div>
      </div>

      {lastBookingCode && (
        <div className="settled-banner" role="status">
          <span>
            Ticket Issued: <strong className="mono">{lastBookingCode}</strong> ({t.ticketing.walkInCash})
          </span>
        </div>
      )}

      <div className="ticketing-grid">
        <section className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap' }}>
            <div className="form-group" style={{ flex: 1, minWidth: 240, marginBottom: 0 }}>
              <label htmlFor="walkin-trip">{t.ticketing.activeTrip}</label>
              <select
                id="walkin-trip"
                value={selectedTrip?.id ?? ''}
                onChange={(e) => {
                  setSelectedTripId(e.target.value);
                  setSelectedSeats([]);
                }}
              >
                {activeTrips.map((tr) => (
                  <option key={tr.id} value={tr.id}>
                    {tr.route} &bull; {tr.plannedDeparture} &bull; Plate {tr.plateNo} ({tr.bookedSeats}/{tr.capacity})
                  </option>
                ))}
              </select>
            </div>
            {selectedTrip && (
              <span className="badge badge-boarding">
                {selectedTrip.status} &bull; {selectedTrip.bay}
              </span>
            )}
          </div>

          <div className="seat-legend">
            <span className="legend-item">
              <span className="legend-swatch" /> {t.ticketing.free}
            </span>
            <span className="legend-item">
              <span className="legend-swatch locked" /> {t.ticketing.locked}
            </span>
            <span className="legend-item">
              <span className="legend-swatch occupied" /> {t.ticketing.occupied}
            </span>
            <span className="legend-item">
              <span className="legend-swatch selected" /> {t.ticketing.selected}
            </span>
          </div>

          <div className="bus-shell" role="group" aria-label="2+2 bus seat layout">
            <div className="bus-front">
              <span>{t.ticketing.frontCabin}</span>
              <SteeringIcon size={18} />
            </div>

            {rows.map(([rowNo, rowSeats]) => {
              const left = rowSeats.filter((s) => s.column === 'A' || s.column === 'B');
              const right = rowSeats.filter((s) => s.column === 'C' || s.column === 'D');
              return (
                <div key={rowNo} className="bus-row">
                  {left.map((seat) => {
                    const isSelected = selectedSeats.includes(seat.label);
                    const remaining = seat.lockSecondsRemaining
                      ? formatCountdown(Math.max(0, seat.lockSecondsRemaining - elapsedSeconds))
                      : null;
                    const cls =
                      seat.status === 'Occupied'
                        ? 'seat-tile occupied'
                        : seat.status === 'Locked'
                          ? 'seat-tile locked'
                          : isSelected
                            ? 'seat-tile selected'
                            : 'seat-tile';
                    return (
                      <button
                        key={seat.label}
                        type="button"
                        className={cls}
                        disabled={seat.status !== 'Free'}
                        onClick={() => toggleSeat(seat.label)}
                        aria-pressed={isSelected}
                      >
                        <span className="mono">{seat.label}</span>
                        {remaining && <span className="seat-timer">{remaining}</span>}
                      </button>
                    );
                  })}

                  <span className="aisle-label">{rowNo === 1 ? t.ticketing.aisle : ''}</span>

                  {right.map((seat) => {
                    const isSelected = selectedSeats.includes(seat.label);
                    const remaining = seat.lockSecondsRemaining
                      ? formatCountdown(Math.max(0, seat.lockSecondsRemaining - elapsedSeconds))
                      : null;
                    const cls =
                      seat.status === 'Occupied'
                        ? 'seat-tile occupied'
                        : seat.status === 'Locked'
                          ? 'seat-tile locked'
                          : isSelected
                            ? 'seat-tile selected'
                            : 'seat-tile';
                    return (
                      <button
                        key={seat.label}
                        type="button"
                        className={cls}
                        disabled={seat.status !== 'Free'}
                        onClick={() => toggleSeat(seat.label)}
                        aria-pressed={isSelected}
                      >
                        <span className="mono">{seat.label}</span>
                        {remaining && <span className="seat-timer">{remaining}</span>}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </section>

        <form className="card" onSubmit={handleSubmit}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, marginBottom: 14 }}>
            <div>
              <h2 style={{ fontSize: '1.02rem', fontWeight: 800 }}>{t.ticketing.checkoutTitle}</h2>
              <p style={{ fontSize: '0.79rem', color: '#64748b' }}>{t.ticketing.checkoutSubtitle}</p>
            </div>
            <span className="badge badge-locked mono">Lock: {lockCountdown}</span>
          </div>

          <div className="form-group">
            <label htmlFor="p-name">{t.ticketing.passengerName}</label>
            <input
              id="p-name"
              required
              placeholder="e.g., Mekdes Alemu"
              value={passengerName}
              onChange={(e) => setPassengerName(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="p-phone">{t.ticketing.phoneNumber}</label>
            <input
              id="p-phone"
              type="tel"
              required
              placeholder="+251911842310"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="summary-box">
            <div className="summary-row">
              <span style={{ color: '#64748b' }}>{t.ticketing.selectedSeats}</span>
              <strong className="mono">
                {selectedSeats.length > 0
                  ? `${selectedSeats.join(', ')} (${selectedSeats.length} ${selectedSeats.length === 1 ? 'seat' : 'seats'})`
                  : 'None'}
              </strong>
            </div>
            <div className="summary-row">
              <span style={{ color: '#64748b' }}>{t.ticketing.officialFare}</span>
              <strong className="tabular">
                {selectedTrip?.fareEtb ?? 0} ETB &times; {selectedSeats.length}
              </strong>
            </div>
            <div className="summary-row">
              <span style={{ color: '#64748b' }}>{t.ticketing.paymentMethod}</span>
              <strong>{t.ticketing.walkInCash}</strong>
            </div>
            <div className="summary-total">
              <span>{t.ticketing.totalDue}</span>
              <span className="amount tabular">{totalDue.toLocaleString()} ETB</span>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '11px 14px' }}
            disabled={selectedSeats.length === 0 || !selectedTrip}
          >
            <TicketIcon size={16} /> {t.ticketing.confirmIssue}
          </button>
        </form>
      </div>
    </div>
  );
}
