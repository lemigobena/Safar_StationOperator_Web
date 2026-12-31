import type { VehicleCategory } from '../types';

export interface VehicleCategoryOption {
  value: VehicleCategory;
  label: string;
  typicalModels: string;
  minSeats: number;
  maxSeats: number;
  defaultSeats: number;
  scope: string;
}

/**
 * Ethiopian Ministry of Transport and Logistics intercity public transport categories.
 */
export const ETHIOPIAN_VEHICLE_CATEGORIES: VehicleCategoryOption[] = [
  {
    value: 'Level 1 Bus',
    label: 'Level 1 Bus (High-Grade / Luxury Coach)',
    typicalModels: 'Yutong, Higer, Golden Dragon, Scania',
    minSeats: 40,
    maxSeats: 65,
    defaultSeats: 45,
    scope: 'Long-distance major corridor routes',
  },
  {
    value: 'Level 2 Bus',
    label: 'Level 2 Bus (Standard Mid-Tier Coach)',
    typicalModels: 'Medium transit coaches (Yutong / Higer)',
    minSeats: 26,
    maxSeats: 40,
    defaultSeats: 35,
    scope: 'Inter-regional cross-country routes',
  },
  {
    value: 'Level 3 Bus',
    label: 'Level 3 Bus (Economy Regional Bus)',
    typicalModels: 'Standard regional coaches',
    minSeats: 30,
    maxSeats: 50,
    defaultSeats: 40,
    scope: 'Core-to-periphery routes (< 400 km)',
  },
  {
    value: 'Coaster / Midi-Bus',
    label: 'Coaster / Midi-Bus',
    typicalModels: 'Toyota Coaster, Higer Midi-Bus',
    minSeats: 20,
    maxSeats: 30,
    defaultSeats: 27,
    scope: 'Medium-distance intercity & regional lines',
  },
  {
    value: 'Minibus (HiAce)',
    label: 'Minibus (HiAce)',
    typicalModels: 'Toyota HiAce',
    minSeats: 11,
    maxSeats: 14,
    defaultSeats: 14,
    scope: 'Short intercity & zonal feeder corridors',
  },
];

export function getVehicleCategoryMeta(category?: VehicleCategory): VehicleCategoryOption | undefined {
  if (!category) return undefined;
  return ETHIOPIAN_VEHICLE_CATEGORIES.find((item) => item.value === category);
}
