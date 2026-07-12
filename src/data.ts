import { Vehicle, Driver, Trip, MaintenanceLog, FuelLog, Expense, User } from './types';

export const DEMO_USERS: User[] = [
  { id: 'u1', email: 'manager@transitops.com', name: 'Marcus Vance', role: 'Fleet Manager' },
  { id: 'u2', email: 'driver@transitops.com', name: 'Alex Mercer', role: 'Driver' },
  { id: 'u3', email: 'safety@transitops.com', name: 'Sarah Jenkins', role: 'Safety Officer' },
  { id: 'u4', email: 'finance@transitops.com', name: 'David Cho', role: 'Financial Analyst' },
];

export const INITIAL_VEHICLES: Vehicle[] = [
  {
    id: 'v1',
    registrationNumber: 'TRK-102',
    name: 'Freightliner Cascadia',
    type: 'Truck',
    maxLoadCapacity: 15000,
    odometer: 142500,
    acquisitionCost: 120000,
    status: 'Available',
    region: 'North',
    documents: [
      { id: 'd1', name: 'Commercial Registration', expiryDate: '2027-05-15', fileName: 'reg_trk102.pdf', fileSize: '1.2 MB' },
      { id: 'd2', name: 'Insurance Policy', expiryDate: '2026-11-20', fileName: 'ins_trk102.pdf', fileSize: '2.4 MB' }
    ]
  },
  {
    id: 'v2',
    registrationNumber: 'VAN-031',
    name: 'Ford Transit 350 HD',
    type: 'Van',
    maxLoadCapacity: 1600,
    odometer: 48200,
    acquisitionCost: 45000,
    status: 'On Trip',
    region: 'South',
    documents: [
      { id: 'd3', name: 'Standard Registration', expiryDate: '2026-09-10', fileName: 'reg_van031.pdf', fileSize: '850 KB' }
    ]
  },
  {
    id: 'v3',
    registrationNumber: 'REF-088',
    name: 'Peterbilt 579 Reefer',
    type: 'Reefer',
    maxLoadCapacity: 20000,
    odometer: 98100,
    acquisitionCost: 165000,
    status: 'In Shop',
    region: 'East',
    documents: [
      { id: 'd4', name: 'Emission Compliance', expiryDate: '2026-08-01', fileName: 'emission_ref088.pdf', fileSize: '1.1 MB' }
    ]
  },
  {
    id: 'v4',
    registrationNumber: 'VAN-002',
    name: 'Mercedes-Benz Sprinter',
    type: 'Van',
    maxLoadCapacity: 1800,
    odometer: 112000,
    acquisitionCost: 52000,
    status: 'Retired',
    region: 'West',
    documents: []
  }
];

export const INITIAL_DRIVERS: Driver[] = [
  {
    id: 'dr1',
    name: 'John Doe',
    licenseNumber: 'DL-9821039',
    licenseCategory: 'Class A CDL',
    licenseExpiryDate: '2027-10-12',
    contactNumber: '+1 (555) 234-5678',
    safetyScore: 94,
    status: 'Available',
    region: 'North'
  },
  {
    id: 'dr2',
    name: 'Sarah Connor',
    licenseNumber: 'DL-5529103',
    licenseCategory: 'Class B CDL',
    licenseExpiryDate: '2026-06-15', // Expired based on current time July 2026
    contactNumber: '+1 (555) 876-5432',
    safetyScore: 88,
    status: 'Off Duty',
    region: 'South'
  },
  {
    id: 'dr3',
    name: 'Robert Chen',
    licenseNumber: 'DL-3019842',
    licenseCategory: 'Class A CDL',
    licenseExpiryDate: '2028-01-30',
    contactNumber: '+1 (555) 456-7890',
    safetyScore: 98,
    status: 'On Trip',
    region: 'East'
  },
  {
    id: 'dr4',
    name: 'Emily Watson',
    licenseNumber: 'DL-1102948',
    licenseCategory: 'Class B CDL',
    licenseExpiryDate: '2027-02-18',
    contactNumber: '+1 (555) 987-6543',
    safetyScore: 65,
    status: 'Suspended',
    region: 'West'
  }
];

export const INITIAL_TRIPS: Trip[] = [
  {
    id: 't1',
    source: 'Chicago Logistics Hub',
    destination: 'Detroit Distribution Center',
    vehicleId: 'v1',
    driverId: 'dr1',
    cargoWeight: 12500,
    plannedDistance: 450,
    actualDistance: 450,
    fuelConsumed: 150,
    revenue: 1800,
    status: 'Completed',
    dispatchDate: '2026-07-02',
    completeDate: '2026-07-03'
  },
  {
    id: 't2',
    source: 'Dallas Depot',
    destination: 'Houston Retail Center',
    vehicleId: 'v2',
    driverId: 'dr3',
    cargoWeight: 1200,
    plannedDistance: 390,
    revenue: 950,
    status: 'Dispatched',
    dispatchDate: '2026-07-11'
  },
  {
    id: 't3',
    source: 'Atlanta Terminal',
    destination: 'Miami Port Terminal',
    vehicleId: 'v1',
    driverId: 'dr1',
    cargoWeight: 14000,
    plannedDistance: 1060,
    revenue: 3500,
    status: 'Draft'
  }
];

export const INITIAL_MAINTENANCE_LOGS: MaintenanceLog[] = [
  {
    id: 'm1',
    vehicleId: 'v3',
    description: 'Refrigeration unit compressor replacement & full service',
    cost: 1850,
    startDate: '2026-07-10',
    status: 'Active'
  },
  {
    id: 'm2',
    vehicleId: 'v1',
    description: 'Routine 100k-mile engine service & brake pad replacement',
    cost: 1200,
    startDate: '2026-06-15',
    endDate: '2026-06-17',
    status: 'Completed'
  },
  {
    id: 'm3',
    vehicleId: 'v2',
    description: 'Tire rotation & front wheel alignment',
    cost: 280,
    startDate: '2026-05-10',
    endDate: '2026-05-10',
    status: 'Completed'
  }
];

export const INITIAL_FUEL_LOGS: FuelLog[] = [
  {
    id: 'f1',
    vehicleId: 'v1',
    date: '2026-07-02',
    liters: 150,
    cost: 225,
    odometer: 142100
  },
  {
    id: 'f2',
    vehicleId: 'v2',
    date: '2026-07-05',
    liters: 65,
    cost: 98,
    odometer: 47900
  },
  {
    id: 'f3',
    vehicleId: 'v3',
    date: '2026-06-28',
    liters: 220,
    cost: 330,
    odometer: 97800
  }
];

export const INITIAL_EXPENSES: Expense[] = [
  {
    id: 'e1',
    vehicleId: 'v1',
    date: '2026-07-02',
    type: 'Toll',
    amount: 45,
    description: 'I-80 Turnpike toll charges'
  },
  {
    id: 'e2',
    vehicleId: 'v2',
    date: '2026-07-11',
    type: 'Permit',
    amount: 120,
    description: 'Oversize load state transit permit'
  },
  {
    id: 'e3',
    vehicleId: 'v1',
    date: '2026-07-03',
    type: 'Insurance',
    amount: 350,
    description: 'Monthly fleet liability premium allocation'
  }
];
