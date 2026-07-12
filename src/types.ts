export type Role = 'Fleet Manager' | 'Driver' | 'Safety Officer' | 'Financial Analyst';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export type VehicleStatus = 'Available' | 'On Trip' | 'In Shop' | 'Retired';

export interface VehicleDocument {
  id: string;
  name: string;
  expiryDate: string;
  fileName: string;
  fileSize: string;
}

export interface Vehicle {
  id: string;
  registrationNumber: string; // Unique
  name: string; // Model
  type: 'Truck' | 'Van' | 'Sedan' | 'Bus' | 'Reefer';
  maxLoadCapacity: number; // in kg
  odometer: number; // in km
  acquisitionCost: number; // in $
  status: VehicleStatus;
  region: 'North' | 'South' | 'East' | 'West';
  documents: VehicleDocument[];
}

export type DriverStatus = 'Available' | 'On Trip' | 'Off Duty' | 'Suspended';

export interface Driver {
  id: string;
  name: string;
  licenseNumber: string;
  licenseCategory: string; // e.g. Class A, Class B
  licenseExpiryDate: string; // YYYY-MM-DD
  contactNumber: string;
  safetyScore: number; // 0-100
  status: DriverStatus;
  region: 'North' | 'South' | 'East' | 'West';
}

export type TripStatus = 'Draft' | 'Dispatched' | 'Completed' | 'Cancelled';

export interface Trip {
  id: string;
  source: string;
  destination: string;
  vehicleId: string;
  driverId: string;
  cargoWeight: number; // in kg
  plannedDistance: number; // in km
  actualDistance?: number; // in km (for completing)
  fuelConsumed?: number; // in liters (for completing)
  revenue: number; // in $ (for ROI calculations)
  status: TripStatus;
  dispatchDate?: string;
  completeDate?: string;
}

export interface MaintenanceLog {
  id: string;
  vehicleId: string;
  description: string;
  cost: number;
  startDate: string;
  endDate?: string;
  status: 'Active' | 'Completed';
}

export interface FuelLog {
  id: string;
  vehicleId: string;
  date: string;
  liters: number;
  cost: number;
  odometer: number;
}

export interface Expense {
  id: string;
  vehicleId: string;
  date: string;
  type: 'Toll' | 'Permit' | 'Insurance' | 'Other';
  amount: number;
  description: string;
}
