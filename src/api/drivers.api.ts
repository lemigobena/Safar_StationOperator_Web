import type { DriverProfile } from '../types';

export const INITIAL_DRIVERS: DriverProfile[] = [
  {
    id: 'drv-1',
    name: 'Dawit Bekele',
    phone: '+251911234567',
    nationalId: 'FIN-8841-2094',
    licenseNo: 'ETH-DL-90211',
    licenseExpiry: '2028-04-12',
    plateNo: 'AA-3-48210',
    seatCapacity: 44,
    settlementDueEtb: 14300,
  },
  {
    id: 'drv-2',
    name: 'Kebede Alemu',
    phone: '+251922987654',
    nationalId: 'FIN-3319-7742',
    licenseNo: 'ETH-DL-44120',
    licenseExpiry: '2027-11-30',
    plateNo: 'OR-3-19044',
    seatCapacity: 45,
    settlementDueEtb: 21600,
  },
  {
    id: 'drv-3',
    name: 'Tola Gemechu',
    phone: '+251933456789',
    nationalId: 'FIN-5520-1183',
    licenseNo: 'ETH-DL-77812',
    licenseExpiry: '2029-01-19',
    plateNo: 'OR-2-77412',
    seatCapacity: 15,
    settlementDueEtb: 1980,
  },
];
