import React, { useEffect, useState } from 'react';
import { getVehicles, dispatchTrip, type Vehicle } from '../api'; // Adjust to './api' if in src/

interface Driver {
  id: string;
  name: string;
  status: string;
  licenseNumber: string;
}

export const TripDispatcher: React.FC = () => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Form States
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>('');
  const [selectedDriverId, setSelectedDriverId] = useState<string>('');
  const [source, setSource] = useState<string>('Gandhinagar Depot');
  const [destination, setDestination] = useState<string>('Ahmedabad Hub');
  const [cargoWeight, setCargoWeight] = useState<string>('');
  const [plannedDistance, setPlannedDistance] = useState<string>('38');

  // UI Feedback States
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Fetch available vehicles & drivers on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Fetch vehicles
        const vehicleRes = await getVehicles();
        const availableVehicles = vehicleRes.data.filter((v) => v.status === 'AVAILABLE');
        setVehicles(availableVehicles);

        // Fetch drivers (or fallback to mock if driver endpoint isn't up)
        const driverRes = await fetch('http://localhost:5000/api/drivers').then((r) => r.json()).catch(() => null);
        if (driverRes && driverRes.data) {
          const availableDrivers = driverRes.data.filter((d: Driver) => d.status === 'AVAILABLE');
          setDrivers(availableDrivers);
        }
      } catch (err: any) {
        setErrorMessage('Failed to load available fleet resources.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Selected vehicle object for live load validation
  const selectedVehicle = vehicles.find((v) => v.id === selectedVehicleId);
  const isOverweight = selectedVehicle
    ? Number(cargoWeight) > selectedVehicle.maxLoadCapacityKg
    : false;

  // Form Submit Handler
  const handleDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (isOverweight) {
      setErrorMessage(
        `Cargo weight (${cargoWeight}kg) exceeds maximum capacity (${selectedVehicle?.maxLoadCapacityKg}kg) for ${selectedVehicle?.registrationNo}.`
      );
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await dispatchTrip({
        vehicleId: selectedVehicleId,
        driverId: selectedDriverId,
        source,
        destination,
        cargoWeightKg: Number(cargoWeight),
        plannedDistanceKm: Number(plannedDistance),
      });

      setSuccessMessage(`Trip dispatched successfully! Assigned Vehicle & Driver are now ON TRIP.`);
      
      // Reset form fields
      setSelectedVehicleId('');
      setSelectedDriverId('');
      setCargoWeight('');

      // Refresh vehicle list to update status
      const updatedVehicles = await getVehicles();
      setVehicles(updatedVehicles.data.filter((v) => v.status === 'AVAILABLE'));
    } catch (err: any) {
      setErrorMessage(err.message || 'Dispatch failed. Please check backend logs.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return <div className="p-6 text-gray-500 text-center">Loading Dispatcher Resources...</div>;
  }

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-xl shadow-md border border-gray-100">
      <div className="flex items-center justify-between mb-6 pb-3 border-b">
        <h2 className="text-2xl font-bold text-gray-800">Trip Dispatcher</h2>
        <span className="text-xs bg-blue-100 text-blue-800 px-3 py-1 rounded-full font-semibold">
          Live Validation Active
        </span>
      </div>

      {/* Alert Banners */}
      {errorMessage && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg">
          ⚠️ {errorMessage}
        </div>
      )}

      {successMessage && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 text-sm rounded-lg">
          ✅ {successMessage}
        </div>
      )}

      <form onSubmit={handleDispatch} className="space-y-4">
        {/* Route Details */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Source</label>
            <input
              type="text"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              className="w-full p-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Destination</label>
            <input
              type="text"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full p-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              required
            />
          </div>
        </div>

        {/* Vehicle Selection */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Select Available Vehicle</label>
          <select
            value={selectedVehicleId}
            onChange={(e) => setSelectedVehicleId(e.target.value)}
            className="w-full p-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white"
            required
          >
            <option value="">-- Choose Vehicle --</option>
            {vehicles.map((v) => (
              <option key={v.id} value={v.id}>
                {v.registrationNo} - {v.nameModel} (Max Load: {v.maxLoadCapacityKg} kg)
              </option>
            ))}
          </select>
        </div>

        {/* Driver Selection */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Select Available Driver</label>
          <select
            value={selectedDriverId}
            onChange={(e) => setSelectedDriverId(e.target.value)}
            className="w-full p-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white"
            required
          >
            <option value="">-- Choose Driver --</option>
            {drivers.length > 0 ? (
              drivers.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.licenseNumber})
                </option>
              ))
            ) : (
              // Fallback selection if driver list is retrieved directly
              <option value="driver-uuid-placeholder">John Doe (DL-092384)</option>
            )}
          </select>
        </div>

        {/* Cargo & Distance */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Cargo Weight (kg)</label>
            <input
              type="number"
              min={0}
              value={cargoWeight}
              onChange={(e) => setCargoWeight(e.target.value)}
              className="w-full p-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Planned Distance (km)</label>
            <input
              type="number"
              min={0}
              value={plannedDistance}
              onChange={(e) => setPlannedDistance(e.target.value)}
              className="w-full p-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              required
            />
          </div>
        </div>

        {selectedVehicle && (
          <div className="text-sm text-gray-600">
            Selected Vehicle Capacity: {selectedVehicle.maxLoadCapacityKg} kg
          </div>
        )}

        {isOverweight && (
          <div className="text-sm text-red-600">Warning: Cargo exceeds vehicle capacity!</div>
        )}

        <div className="pt-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg font-semibold disabled:opacity-60"
          >
            {isSubmitting ? 'Dispatching...' : 'Dispatch Trip'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default TripDispatcher;