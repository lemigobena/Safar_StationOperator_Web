import type { DriverProfile } from '../types';
import { apiFetch } from './client';

export const INITIAL_DRIVERS: DriverProfile[] = [
  {
    id: 'drv-1',
    name: 'Dawit Kebede',
    phone: '+251911234567',
    nationalId: 'FAN-89241033',
    licenseNo: 'ET-DL-492018',
    licenseExpiry: '2027-08-30',
    routePermitExpiry: '2027-04-15',
    plateNo: 'AA-3-48210',
    seatCapacity: 45,
    status: 'Active',
    settlementDueEtb: 0,
  },
  {
    id: 'drv-2',
    name: 'Solomon Bekele',
    phone: '+251922987654',
    nationalId: 'FAN-44109821',
    licenseNo: 'ET-DL-381920',
    licenseExpiry: '2027-06-15',
    routePermitExpiry: '2027-05-20',
    plateNo: 'AA-3-71904',
    seatCapacity: 45,
    status: 'Active',
    settlementDueEtb: 36852,
  },
  {
    id: 'drv-3',
    name: 'Yohannes Girma',
    phone: '+251933456789',
    nationalId: 'FAN-31894012',
    licenseNo: 'ET-DL-204911',
    licenseExpiry: '2026-12-01',
    routePermitExpiry: '2027-01-12',
    plateNo: 'OR-3-77218',
    seatCapacity: 45,
    status: 'License Expired',
    settlementDueEtb: 0,
  },
  {
    id: 'drv-4',
    name: 'Bekele Tulu',
    phone: '+251911882210',
    nationalId: 'FAN-1029384',
    licenseNo: 'ET-DL-119842',
    licenseExpiry: '2027-02-10',
    routePermitExpiry: '2027-02-28',
    plateNo: 'OR-3-29011',
    seatCapacity: 32,
    status: 'Suspended',
    settlementDueEtb: 0,
  },
];

export async function fetchDriversApi(params: {
  search?: string;
  status?: string;
} = {}): Promise<{ items: DriverProfile[]; total: number }> {
  const qs = new URLSearchParams();
  if (params.search) qs.set('search', params.search);
  if (params.status) qs.set('status', params.status);
  const query = qs.toString();
  return apiFetch<{ items: DriverProfile[]; total: number }>(`/api/drivers${query ? `?${query}` : ''}`);
}

export async function lookupDriverByNidApi(nid: string): Promise<DriverProfile> {
  return apiFetch<DriverProfile>(`/api/drivers/nid/${encodeURIComponent(nid)}`);
}

export async function registerDriverApi(
  payload: Omit<DriverProfile, 'id' | 'settlementDueEtb' | 'status'>
): Promise<DriverProfile> {
  return apiFetch<DriverProfile>('/api/drivers', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
