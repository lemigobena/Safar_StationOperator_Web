import { apiFetch } from './client';

export type DriverQueueRequestStatus =
  | 'Pending'
  | 'Approved'
  | 'Rejected'
  | 'Cancelled'
  | 'Expired';

export interface DriverQueueRequest {
  id: string;
  status: DriverQueueRequestStatus;
  routeId: string;
  origin: string;
  originStationName: string;
  destination: string;
  destinationStationName: string;
  officialFareEtb: number;
  vehicleId: string;
  plateNo: string;
  seatCapacity: number;
  plannedDeparture: string;
  waitingSeats: number;
  waitingSeatsNow: number;
  approvedSeats: number;
  rejectionReason: string | null;
  decidedAt: string | null;
  tripId: string | null;
  createdAt: string;
  driver: {
    id: string;
    name: string;
    phone: string;
    licenseNo: string;
    licenseExpiry: string;
  };
}

export async function fetchQueueRequestsApi(
  status?: DriverQueueRequestStatus
): Promise<{ requests: DriverQueueRequest[] }> {
  const qs = status ? `?status=${encodeURIComponent(status)}` : '';
  return apiFetch<{ requests: DriverQueueRequest[] }>(`/api/queue-requests${qs}`);
}

export async function decideQueueRequestApi(
  id: string,
  payload: { decision: 'Approved' } | { decision: 'Rejected'; reason: string }
): Promise<{ request: DriverQueueRequest; trip?: unknown }> {
  return apiFetch(`/api/queue-requests/${encodeURIComponent(id)}/decision`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
