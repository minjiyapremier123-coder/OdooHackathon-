const BASE_URL = 'http://localhost:5000/api';

/**
 * Generic API wrapper with automatic error handling
 */
async function fetchAPI<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  const data = await response.json();

  if (!response.ok || data.success === false) {
    throw new Error(data.message || 'An error occurred while fetching data.');
  }

  return data;
}

// ==========================================
// 🚗 VEHICLES API
// ==========================================

export interface Vehicle {
  id: string;
  registrationNo: string;
  nameModel: string;
  type: string;
  maxLoadCapacityKg: number;
  odometerKm: number;
  acquisitionCost: number;
  status: 'AVAILABLE' | 'ON_TRIP' | 'IN_SHOP' | 'RETIRED';
}

export const getVehicles = async (): Promise<{ success: boolean; data: Vehicle[] }> => {
  return fetchAPI<{ success: boolean; data: Vehicle[] }>('/vehicles');
};

export const createVehicle = async (vehicleData: Omit<Vehicle, 'id' | 'status'>) => {
  return fetchAPI<{ success: boolean; data: Vehicle }>('/vehicles', {
    method: 'POST',
    body: JSON.stringify(vehicleData),
  });
};

// ==========================================
// 🚚 TRIPS & DISPATCHER API
// ==========================================

export interface DispatchTripPayload {
  vehicleId: string;
  driverId: string;
  source: string;
  destination: string;
  cargoWeightKg: number;
  plannedDistanceKm: number;
}

export const dispatchTrip = async (payload: DispatchTripPayload) => {
  return fetchAPI<{ success: boolean; data: any }>('/trips/dispatch', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
};

// ==========================================
// 🔧 MAINTENANCE LOGS API
// ==========================================

export interface MaintenancePayload {
  vehicleId: string;
  serviceType: string;
  cost: number;
  startDate: string;
}

export const createMaintenanceRecord = async (payload: MaintenancePayload) => {
  return fetchAPI<{ success: boolean; data: any }>('/maintenance', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
};

export const completeMaintenance = async (maintenanceId: string) => {
  return fetchAPI<{ success: boolean; message: string }>(`/maintenance/${maintenanceId}/complete`, {
    method: 'PATCH',
  });
};

// ==========================================
// 📊 DASHBOARD & ANALYTICS API
// ==========================================

export const getDashboardStats = async () => {
  return fetchAPI<{
    activeVehicles: number;
    tripsInProgres: number;
    availableDrivers: number;
    maintenanceAlerts: number;
  }>('/analytics/stats');
};

export const checkServerHealth = async () => {
  return fetchAPI<{ status: string; timestamp: string }>('/health');
};