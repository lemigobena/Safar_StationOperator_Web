import type { WalkInSeat } from '../types';
import { apiFetch } from './client';

const COLUMNS: ('A' | 'B' | 'C' | 'D')[] = ['A', 'B', 'C', 'D'];

export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function getSeatsForTrip(capacity: number, _bookedCount: number): WalkInSeat[] {
  const rows = Math.min(Math.max(Math.ceil(capacity / 4), 5), 6);
  const seats: WalkInSeat[] = [];

  for (let row = 1; row <= rows; row++) {
    for (let colIdx = 0; colIdx < COLUMNS.length; colIdx++) {
      const column = COLUMNS[colIdx];
      const seatNo = (row - 1) * 4 + colIdx + 1;
      const label = `${String(row).padStart(2, '0')}${column}`;

      if (label === '02B') {
        seats.push({
          seatNo,
          label,
          row,
          column,
          status: 'Locked',
          lockSecondsRemaining: 582,
        });
      } else if (label === '04C') {
        seats.push({
          seatNo,
          label,
          row,
          column,
          status: 'Locked',
          lockSecondsRemaining: 435,
        });
      } else if (['01A', '01B', '01C', '01D', '02A', '02C', '04A', '04B', '05C', '05D'].includes(label)) {
        seats.push({
          seatNo,
          label,
          row,
          column,
          status: 'Occupied',
          passengerName: `Passenger ${label}`,
        });
      } else {
        seats.push({
          seatNo,
          label,
          row,
          column,
          status: 'Free',
        });
      }
    }
  }

  return seats;
}

export interface ApiReservation {
  id: string;
  tripId: string;
  seatNo: number;
  seatLabel: string;
  walkInName: string;
  walkInPhone: string;
  bookingCode: string;
  status: 'Locked' | 'Confirmed' | 'Cancelled' | 'Expired';
  lockedUntil: string | null;
}

export interface CheckoutApiResponse {
  ticketNo: string;
  approvalCode: string | null;
  totalAmountEtb: number;
  method: string;
  reservations: ApiReservation[];
}

export async function fetchTripReservationsApi(
  tripId: string
): Promise<{ items: ApiReservation[]; total: number }> {
  return apiFetch<{ items: ApiReservation[]; total: number }>(`/api/reservations/trip/${tripId}`);
}

export async function holdSeatsApi(payload: {
  tripId: string;
  seats: string[];
  walkInName: string;
  walkInPhone: string;
}): Promise<{ lockedUntil: string; reservations: ApiReservation[] }> {
  return apiFetch('/api/reservations', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function checkoutReservationsApi(payload: {
  reservationIds: string[];
  method?: 'OperatorCash' | 'MobileMoney';
}): Promise<CheckoutApiResponse> {
  return apiFetch<CheckoutApiResponse>('/api/reservations/checkout', {
    method: 'POST',
    body: JSON.stringify({ method: 'OperatorCash', ...payload }),
  });
}
