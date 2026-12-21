import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { ApiError, getAuthToken } from '../api/client';
import {
  checkoutReservationsApi,
  fetchTripReservationsApi,
  formatCountdown,
  getSeatsForTrip,
  holdSeatsApi,
  type ApiReservation,
} from '../api/reservations.api';
import { SteeringIcon, TicketIcon } from '../components/Icons';
import { TicketReceiptView } from '../components/TicketReceiptView';
import { TRANSLATIONS } from '../i18n/translations';
import type { IssuedTicket, Language, TripRecord, WalkInSeat } from '../types';

interface TicketingPageProps {
  trips: TripRecord[];
  lang: Language;
  onBookWalkIn: (tripId: string, seatCount: number, passengerName: string) => void;
}

const SEED_RECENT: IssuedTicket[] = [
  {
    ticketNo: 'TKT-2026-8840',
    approvalCode: 'APR-2026-0419',
    tripId: 'TRP-2026-081',
    origin: 'Addis Ababa',
    destination: 'Hawassa',
    terminalBay: 'Bay 04',
    departureTime: '14:30',
    passengerName: 'Abel Tesfaye',
    passengerPhone: '+251911002233',
    seats: ['02C'],
    plateNo: 'AA-3-48210',
    totalEtb: 650,
    qrCode: 'SFR-8840-HWA',
    issuedAt: '14:04',
  },
  {
    ticketNo: 'TKT-2026-8839',
    approvalCode: 'APR-2026-0418',
    tripId: 'TRP-2026-082',
    origin: 'Addis Ababa',
    destination: 'Bahir Dar',
    terminalBay: 'Bay 02',
    departureTime: '15:00',
    passengerName: 'Hanna Bekele',
    passengerPhone: '+251922114455',
    seats: ['01D'],
    plateNo: 'AA-3-71904',
    totalEtb: 950,
    qrCode: 'SFR-8839-BJR',
    issuedAt: '13:52',
  },
];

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
  const [issuedTicket, setIssuedTicket] = useState<IssuedTicket | null>(null);
  const [recentTickets, setRecentTickets] = useState<IssuedTicket[]>(SEED_RECENT);
  const [apiReservations, setApiReservations] = useState<ApiReservation[]>([]);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const selectedTrip = activeTrips.find((tr) => tr.id === selectedTripId) ?? activeTrips[0];

  useEffect(() => {
    if (!selectedTrip || !getAuthToken()) return;
    let cancelled = false;
    void fetchTripReservationsApi(selectedTrip.id)
      .then((res) => {
        if (!cancelled) setApiReservations(res.items);
      })
      .catch(() => {
        if (!cancelled) setApiReservations([]);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedTrip]);

  const seats = useMemo(() => {
    if (!selectedTrip) return [];
    const base = getSeatsForTrip(selectedTrip.capacity, selectedTrip.bookedSeats);
    if (apiReservations.length === 0) return base;

    const byLabel = new Map<string, ApiReservation>();
    for (const r of apiReservations) {
      if (r.status === 'Locked' || r.status === 'Confirmed') {
        byLabel.set(r.seatLabel, r);
      }
    }

    return base.map((seat) => {
      const live = byLabel.get(seat.label);
      if (!live) return seat;
      if (live.status === 'Confirmed') {
        return { ...seat, status: 'Occupied' as const, passengerName: live.walkInName };
      }
      const remaining = live.lockedUntil
        ? Math.max(0, Math.floor((Date.parse(live.lockedUntil) - nowMs) / 1000))
        : 600;
      return { ...seat, status: 'Locked' as const, lockSecondsRemaining: remaining };
    });
  }, [selectedTrip, apiReservations, nowMs]);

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
    setError(null);
    setSelectedSeats((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label].sort()
    );
  };

  const lockCountdown = formatCountdown(Math.max(0, 582 - elapsedSeconds));
  const totalDue = selectedSeats.length * (selectedTrip?.fareEtb ?? 0);

  const issueLocalTicket = (ticketNo: string, approvalCode: string, totalEtb: number) => {
    if (!selectedTrip) return;
    const destCode = selectedTrip.destination.slice(0, 3).toUpperCase();
    const numPart = ticketNo.split('-').pop() ?? '8841';
    const ticket: IssuedTicket = {
      ticketNo,
      approvalCode,
      tripId: selectedTrip.id,
      origin: selectedTrip.origin,
      destination: selectedTrip.destination,
      terminalBay: selectedTrip.bay,
      departureTime: selectedTrip.plannedDeparture,
      passengerName: passengerName.trim(),
      passengerPhone: phone.trim(),
      seats: [...selectedSeats],
      plateNo: selectedTrip.plateNo,
      totalEtb,
      qrCode: `SFR-${numPart}-${destCode}`,
      issuedAt: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
    };

    onBookWalkIn(selectedTrip.id, selectedSeats.length, passengerName);
    setRecentTickets((prev) => [ticket, ...prev]);
    setIssuedTicket(ticket);
    setSelectedSeats([]);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedTrip || selectedSeats.length === 0) return;

    setError(null);
    if (getAuthToken()) {
      setSubmitting(true);
      try {
        const held = await holdSeatsApi({
          tripId: selectedTrip.id,
          seats: selectedSeats,
          walkInName: passengerName.trim(),
          walkInPhone: phone.trim(),
        });
        const receipt = await checkoutReservationsApi({
          reservationIds: held.reservations.map((r) => r.id),
          method: 'OperatorCash',
        });
        setApiReservations((prev) => [...prev, ...receipt.reservations]);
        issueLocalTicket(
          receipt.ticketNo,
          receipt.approvalCode ?? selectedTrip.approvalCode ?? 'APR-2026-0419',
          receipt.totalAmountEtb
        );
        return;
      } catch (err) {
        if (!(err instanceof ApiError && err.status === 0)) {
          setError(err instanceof Error ? err.message : 'Unable to issue ticket');
          return;
        }
      } finally {
        setSubmitting(false);
      }
    }

    const seq = 8841 + (recentTickets.length - SEED_RECENT.length);
    issueLocalTicket(`TKT-2026-${seq}`, selectedTrip.approvalCode ?? 'APR-2026-0419', totalDue);
  };

  const renderSeatButton = (seat: WalkInSeat) => {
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
  };

  if (issuedTicket) {
    return (
      <TicketReceiptView
        ticket={issuedTicket}
        recentTickets={recentTickets.slice(0, 4)}
        onBack={() => setIssuedTicket(null)}
      />
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t.ticketing.title}</h1>
          <p className="page-subtitle">{t.ticketing.subtitle}</p>
        </div>
      </div>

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
                  setApiReservations([]);
                  setError(null);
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
                  {left.map(renderSeatButton)}
                  <span className="aisle-label">{rowNo === 1 ? t.ticketing.aisle : ''}</span>
                  {right.map(renderSeatButton)}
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

          {error && (
            <div className="alert-blocked" role="alert" style={{ padding: '9px 12px' }}>
              <span>{error}</span>
            </div>
          )}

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
            disabled={submitting || selectedSeats.length === 0 || !selectedTrip}
          >
            <TicketIcon size={16} /> {submitting ? 'Issuing…' : t.ticketing.confirmIssue}
          </button>
        </form>
      </div>
    </div>
  );
}
