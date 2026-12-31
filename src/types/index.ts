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

export type VehicleCategory =
  | 'Level 1 Bus'
  | 'Level 2 Bus'
  | 'Level 3 Bus'
  | 'Coaster / Midi-Bus'
  | 'Minibus (HiAce)';

export type QueueSource = 'Driver Cancelled' | 'No Car Available' | 'Walk-in Waitlist';
export type QueueStatus = 'Waiting' | 'Assigned' | 'Cancelled';

export interface QueueEntry {
  id: string;
  route: string;
  passengerName: string;
  phone: string;
  seatsRequested: number;
  source: QueueSource;
  sourceTripId?: string;
  note?: string;
  status: QueueStatus;
  assignedTripId?: string;
  createdAt: string;
}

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
  flaggedByOperator?: boolean;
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
  vehicleCategory?: VehicleCategory;
  seatCapacity: number;
  status: DriverStatus;
  settlementDueEtb: number;
}
