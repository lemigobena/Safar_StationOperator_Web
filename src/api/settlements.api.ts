import { apiFetch } from './client';

export interface SettlementApiRecord {
  id: string;
  voucherNo: string;
  tripId: string;
  driverId: string;
  operatorId: string;
  grossAmount: number;
  commissionAmount: number;
  gateLevyAmount: number;
  netAmount: number;
  method: string;
  settledAt: string;
}

export async function fetchSettlementsApi(): Promise<{
  items: SettlementApiRecord[];
  total: number;
}> {
  return apiFetch<{ items: SettlementApiRecord[]; total: number }>(
    '/api/station-operators/settlements'
  );
}

export async function createSettlementApi(payload: {
  tripId: string;
  method?: string;
}): Promise<SettlementApiRecord> {
  return apiFetch<SettlementApiRecord>('/api/station-operators/settlements', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
