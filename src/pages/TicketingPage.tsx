import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ApiError, getAuthToken } from '../api/client';
import {
  checkoutReservationsApi,
  fetchTripReservationsApi,
  formatCountdown,
  getSeatsForTrip,
  holdSeatsApi,
  type ApiReservation,
} from '../api/reservations.api';
import { SearchIcon, SteeringIcon, TicketIcon } from '../components/Icons';
import { TicketReceiptView } from '../components/TicketReceiptView';
import { TRANSLATIONS } from '../i18n/translations';
import type { IssuedTicket, Language, TripRecord, WalkInSeat } from '../types';

interface TicketingPageProps {
  trips: TripRecord[];
  lang: Language;
  onBookWalkIn: (tripId: string, seatCount: number, passengerName: string) => void;
}

export function TicketingPage({ trips, lang, onBookWalkIn }: TicketingPageProps) {
  const t = TRANSLATIONS[lang];
  const [searchParams] = useSearchParams();
  const activeTrips = useMemo(
    () => trips.filter((tr) => tr.status !== 'Departed' && tr.status !== 'Flagged' && tr.status !== 'Rejected'),
    [trips]
  );

  const [tripSearch, setTripSearch] = useState('');
  const [routeFilter, setRouteFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedTripId, setSelectedTripId] = useState(() => {
    const requested = searchParams.get('trip');
    if (requested && activeTrips.some((tr) => tr.id === requested)) {
      return requested;
    }
    return activeTrips[0]?.id ?? '';
  });
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [passengerName, setPassengerName] = useState('');
  const [phone, setPhone] = useState('');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [issuedTicket, setIssuedTicket] = useState<IssuedTicket | null>(null);
  const [recentTickets, setRecentTickets] = useState<IssuedTicket[]>([]);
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

  const routes = useMemo(() => Array.from(new Set(activeTrips.map((tr) => tr.route))), [activeTrips]);

  const filteredTrips = useMemo(() => {
    const q = tripSearch.trim().toLowerCase();
    return activeTrips.filter((tr) => {
      if (routeFilter !== 'ALL' && tr.route !== routeFilter) return false;
      if (statusFilter !== 'ALL' && tr.status !== statusFilter) return false;
      if (q) {
        const hay = `${tr.route} ${tr.plateNo} ${tr.driverName} ${tr.bay} ${tr.approvalCode ?? ''}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [activeTrips, tripSearch, routeFilter, statusFilter]);

  const selectedTrip =
    activeTrips.find((tr) => tr.id === selectedTripId) ?? filteredTrips[0] ?? activeTrips[0];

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

  const lockCountdown = formatCountdown(Math.max(0, 600 - elapsedSeconds));
  const totalDue = selectedSeats.length * (selectedTrip?.fareEtb ?? 0);

  const issueLocalTicket = (ticketNo: string, approvalCode: string, totalEtb: number) => {
    if (!selectedTrip) return;
    const destCode = selectedTrip.destination.slice(0, 3).toUpperCase();
    const numPart = ticketNo.split('-').pop() ?? '0001';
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
    setPassengerName('');
    setPhone('');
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
          receipt.approvalCode ?? selectedTrip.approvalCode ?? 'Pending APR',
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

    const seq = 8841 + recentTickets.length;
    issueLocalTicket(`TKT-2026-${seq}`, selectedTrip.approvalCode ?? 'Pending APR', totalDue);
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

      <section className="card" style={{ marginBottom: 20 }}>
        <div className="trip-picker-toolbar">
          <div className="search-input-wrap" style={{ flex: 1, minWidth: 240 }}>
            <SearchIcon size={15} />
            <input
              type="search"
              aria-label="Search available trips and vehicles"
              placeholder="Search route, plate number, driver, or bay..."
              value={tripSearch}
              onChange={(e) => setTripSearch(e.target.value)}
            />
          </div>

          <div className="filter-controls">
            <select
              aria-label="Filter by route"
              value={routeFilter}
              onChange={(e) => setRouteFilter(e.target.value)}
              style={{ width: 'auto', minWidth: 150 }}
            >
              <option value="ALL">All Routes</option>
              {routes.map((route) => (
                <option key={route} value={route}>
                  {route}
                </option>
              ))}
            </select>

            <div className="pill-tabs" role="tablist" aria-label="Filter available trip status">
              {['ALL', 'Boarding', 'Approved', 'Pending'].map((status) => (
                <button
                  key={status}
                  type="button"
                  role="tab"
                  aria-selected={statusFilter === status}
                  className={`pill-tab${statusFilter === status ? ' active' : ''}`}
                  onClick={() => setStatusFilter(status)}
                >
                  {status === 'ALL' ? 'All' : status}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredTrips.length === 0 ? (
          <p style={{ fontSize: '0.84rem', color: '#64748b', padding: '10px 0' }}>
            No available departures match your search or filter.
          </p>
        ) : (
          <div className="trip-picker-grid" role="listbox" aria-label="Available trips">
            {filteredTrips.map((tr) => {
              const availableSeats = Math.max(0, tr.capacity - tr.bookedSeats);
              const isActive = selectedTrip?.id === tr.id;
              return (
                <button
                  key={tr.id}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  className={`trip-pick-card${isActive ? ' active' : ''}`}
                  onClick={() => {
                    setSelectedTripId(tr.id);
                    setSelectedSeats([]);
                    setApiReservations([]);
                    setError(null);
                  }}
                >
                  <div className="trip-pick-top">
                    <span className="trip-pick-route">{tr.route}</span>
                    <span className={`badge badge-${tr.status.toLowerCase()}`}>{tr.status}</span>
                  </div>
                  <div className="trip-pick-meta">
                    <span className="mono">{tr.plateNo}</span>
                    <span className="mono">
                      {tr.plannedDeparture} &bull; {tr.bay}
                    </span>
                  </div>
                  <div className="trip-pick-meta">
                    <span>{tr.driverName}</span>
                    <strong className="tabular" style={{ color: '#0f5c53' }}>
                      {availableSeats} free &bull; {tr.fareEtb} ETB
                    </strong>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      <div className="ticketing-grid">
        <section className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div>
              <h2 style={{ fontSize: '1rem', fontWeight: 800 }}>
                {selectedTrip ? `${selectedTrip.route} — ${selectedTrip.plateNo}` : 'Select a Trip'}
              </h2>
              {selectedTrip && (
                <p className="page-subtitle">
                  {selectedTrip.driverName} &bull; Departs {selectedTrip.plannedDeparture} &bull; {selectedTrip.bay}
                </p>
              )}
            </div>
            {selectedTrip && (
              <span className={`badge badge-${selectedTrip.status.toLowerCase()}`}>
                {selectedTrip.status} &bull; {Math.max(0, selectedTrip.capacity - selectedTrip.bookedSeats)} Seats Open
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

          <div className="bus-shell" role="group" aria-label="Vehicle seat layout">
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
              placeholder="Enter passenger full name"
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
              placeholder="+2519..."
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
