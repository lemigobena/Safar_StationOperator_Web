export type Language = 'EN' | 'AM' | 'AO';

export type TripStatus =
  | 'Announced'
  | 'Boarding'
  | 'Approved'
  | 'Departed'
  | 'Delayed'
  | 'Rejected';

export interface TripRecord {
  id: string;
  route: string;
  driverName: string;
  driverNid: string;
  plateNo: string;
  plannedDeparture: string;
  capacity: number;
  bookedSeats: number;
  fareEtb: number;
  status: TripStatus;
  approvalCode?: string;
}

export interface WalkInSeat {
  seatNo: number;
  status: 'Free' | 'Locked' | 'Occupied';
  passengerName?: string;
}

export interface DriverProfile {
  id: string;
  name: string;
  phone: string;
  nationalId: string;
  licenseNo: string;
  licenseExpiry: string;
  plateNo: string;
  seatCapacity: number;
  settlementDueEtb: number;
}
