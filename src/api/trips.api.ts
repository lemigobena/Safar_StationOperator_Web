import type { TripRecord } from '../types';
import { apiFetch } from './client';

export const INITIAL_TRIPS: TripRecord[] = [
  {
    id: 'TRP-2026-081',
    route: 'Addis–Hawassa',
    origin: 'Addis Ababa',
    destination: 'Hawassa',
    bay: 'Bay 04',
    driverName: 'Dawit Kebede',
    driverNid: 'FAN-89241033',
    plateNo: 'AA-3-48210',
    licenseNo: 'ET-DL-492018',
    licenseExpiry: 'Aug 2027',
    licenseValid: true,
    plannedDeparture: '14:30',
    capacity: 45,
    bookedSeats: 38,
    appBookings: 26,
    walkInBookings: 12,
    fareEtb: 650,
    status: 'Boarding',
    approvalCode: 'APR-2026-0419',
    settlementStatus: 'Settled',
    settlementVoucher: 'STL-2026-0089',
    settledAt: '14:22 EAT',
    settledBy: 'Abebe T.',
  },
  {
    id: 'TRP-2026-082',
    route: 'Addis–Bahir Dar',
    origin: 'Addis Ababa',
    destination: 'Bahir Dar',
    bay: 'Bay 02',
    driverName: 'Solomon Bekele',
    driverNid: 'FAN-44109821',
    plateNo: 'AA-3-71904',
    licenseNo: 'ET-DL-381920',
    licenseExpiry: 'Jun 2027',
    licenseValid: true,
    plannedDeparture: '15:00',
    capacity: 45,
    bookedSeats: 41,
    appBookings: 29,
    walkInBookings: 12,
    fareEtb: 950,
    status: 'Approved',
    approvalCode: 'APR-2026-0418',
    settlementStatus: 'Pending',
    settlementVoucher: 'STL-2026-0090',
  },
  {
    id: 'TRP-2026-083',
    route: 'Addis–Adama',
    origin: 'Addis Ababa',
    destination: 'Adama',
    bay: 'Bay 07',
    driverName: 'Samuel Tadesse',
    driverNid: 'FAN-62051944',
    plateNo: 'OR-3-19452',
    licenseNo: 'ET-DL-512004',
    licenseExpiry: 'Aug 2027',
    licenseValid: true,
    plannedDeparture: '15:15',
    capacity: 45,
    bookedSeats: 22,
    appBookings: 14,
    walkInBookings: 8,
    fareEtb: 400,
    status: 'Pending',
    settlementStatus: 'Pending',
    settlementVoucher: 'STL-2026-0091',
  },
  {
    id: 'TRP-2026-084',
    route: 'Addis–Hawassa',
    origin: 'Addis Ababa',
    destination: 'Hawassa',
    bay: 'Bay 05',
    driverName: 'Yohannes Girma',
    driverNid: 'FAN-31894012',
    plateNo: 'AA-3-55018',
    licenseNo: 'ET-DL-204911',
    licenseExpiry: '2026-12-01',
    licenseValid: false,
    plannedDeparture: '15:45',
    capacity: 45,
    bookedSeats: 14,
    appBookings: 10,
    walkInBookings: 4,
    fareEtb: 650,
    status: 'Flagged',
    holdCode: 'HOLD-0417',
    rejectionReason: 'Driver license expired on Dec 01, 2026 — Departure blocked',
  },
  {
    id: 'TRP-2026-085',
    route: 'Addis–Adama',
    origin: 'Addis Ababa',
    destination: 'Adama',
    bay: 'Bay 08',
    driverName: 'Tadesse Lemma',
    driverNid: 'FAN-77410295',
    plateNo: 'OR-3-80231',
    licenseNo: 'ET-DL-662019',
    licenseExpiry: 'Mar 2027',
    licenseValid: true,
    plannedDeparture: '13:30',
    capacity: 45,
    bookedSeats: 45,
    appBookings: 30,
    walkInBookings: 15,
    fareEtb: 400,
    status: 'Departed',
    approvalCode: 'APR-2026-0412',
    settlementStatus: 'Settled',
    settlementVoucher: 'STL-2026-0088',
    settledAt: '13:18 EAT',
    settledBy: 'Abebe T.',
  },
];

export interface DashboardApiResponse {
  stationId: string;
  stationName: string;
  shift: string;
  kpis: {
    departuresToday: number;
    pendingApprovals: number;
    approvedCount: number;
    flaggedCount: number;
    todayRevenueEtb: number;
    totalBookedSeats: number;
  };
  queue: TripRecord[];
}

export interface ApprovalApiResponse {
  id: string;
  tripId: string;
  approvalCode: string;
  capabilityPassed: boolean;
  decision: 'Approved' | 'Rejected';
  reason?: string;
  decidedAt: string;
}

export async function fetchDashboardApi(): Promise<DashboardApiResponse> {
  return apiFetch<DashboardApiResponse>('/api/station-operators/dashboard');
}

export async function fetchTripsApi(params: {
  corridor?: string;
  plate?: string;
  status?: string;
  search?: string;
} = {}): Promise<{ items: TripRecord[]; total: number }> {
  const qs = new URLSearchParams();
  if (params.corridor) qs.set('corridor', params.corridor);
  if (params.plate) qs.set('plate', params.plate);
  if (params.status) qs.set('status', params.status);
  if (params.search) qs.set('search', params.search);
  const query = qs.toString();
  return apiFetch<{ items: TripRecord[]; total: number }>(`/api/trips${query ? `?${query}` : ''}`);
}

export async function decideApprovalApi(payload: {
  tripId: string;
  capabilityPassed: boolean;
  reason?: string;
}): Promise<ApprovalApiResponse> {
  return apiFetch<ApprovalApiResponse>('/api/approvals', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
