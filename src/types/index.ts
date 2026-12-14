export type Language = 'EN' | 'AM' | 'AO';

export type TripStatus =
  | 'Pending'
  | 'Boarding'
  | 'Approved'
  | 'Flagged'
  | 'Departed'
  | 'Announced'
  | 'Delayed'
  | 'Rejected';

export type DriverStatus = 'Active' | 'License Expired' | 'Suspended';

export interface TripRecord {
  id: string;
  route: string;
  origin: string;
  destination: string;
  bay: string;
  driverName: string;
  driverNid: string;
  plateNo: string;
  licenseNo: string;
  licenseExpiry: string;
  licenseValid: boolean;
  plannedDeparture: string;
  capacity: number;
  bookedSeats: number;
  appBookings: number;
  walkInBookings: number;
  fareEtb: number;
  status: TripStatus;
  approvalCode?: string;
  holdCode?: string;
  rejectionReason?: string;
  settlementStatus?: 'Settled' | 'Pending';
  settlementVoucher?: string;
  settledAt?: string;
  settledBy?: string;
}

export interface WalkInSeat {
  seatNo: number;
  label: string;
  row: number;
  column: 'A' | 'B' | 'C' | 'D';
  status: 'Free' | 'Locked' | 'Occupied';
  lockSecondsRemaining?: number;
  passengerName?: string;
}

export interface IssuedTicket {
  ticketNo: string;
  approvalCode: string;
  tripId: string;
  origin: string;
  destination: string;
  terminalBay: string;
  departureTime: string;
  passengerName: string;
  passengerPhone: string;
  seats: string[];
  plateNo: string;
  totalEtb: number;
  qrCode: string;
  issuedAt: string;
}

export interface DriverProfile {
  id: string;
  name: string;
  phone: string;
  nationalId: string;
  licenseNo: string;
  licenseExpiry: string;
  routePermitExpiry: string;
  plateNo: string;
  seatCapacity: number;
  status: DriverStatus;
  settlementDueEtb: number;
}
