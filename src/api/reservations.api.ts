import type { WalkInSeat } from '../types';

export function getSeatsForTrip(capacity: number, bookedCount: number): WalkInSeat[] {
  return Array.from({ length: Math.min(capacity, 24) }, (_, idx) => {
    const seatNo = idx + 1;
    if (seatNo <= Math.max(1, Math.floor(bookedCount / 2))) {
      return { seatNo, status: 'Occupied', passengerName: `Passenger #${seatNo}` };
    }
    if (seatNo === Math.floor(bookedCount / 2) + 1) {
      return { seatNo, status: 'Locked' };
    }
    return { seatNo, status: 'Free' };
  });
}
