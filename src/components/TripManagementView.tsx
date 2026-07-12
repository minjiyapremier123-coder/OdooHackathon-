import React, { useState } from 'react';
import { 
  Plus, 
  MapPin, 
  User, 
  Truck, 
  Anchor, 
  Check, 
  X, 
  AlertTriangle, 
  Play, 
  Sparkles, 
  History, 
  TrendingUp, 
  Fuel,
  Info
} from 'lucide-react';
import { Trip, Vehicle, Driver } from '../types';

interface TripManagementViewProps {
  trips: Trip[];
  vehicles: Vehicle[];
  drivers: Driver[];
  onCreateTrip: (trip: Omit<Trip, 'id' | 'status'>) => { success: boolean; error?: string };
  onDispatchTrip: (tripId: string) => { success: boolean; error?: string };
  onCompleteTrip: (tripId: string, finalOdometer: number, fuelLiters: number, fuelCost: number) => { success: boolean; error?: string };
  onCancelTrip: (tripId: string) => void;
  canModify: boolean; // Driver / Fleet Manager role check
}

export default function TripManagementView({
  trips,
  vehicles,
  drivers,
  onCreateTrip,
  onDispatchTrip,
  onCompleteTrip,
  onCancelTrip,
  canModify
}: TripManagementViewProps) {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showCompleteModal, setShowCompleteModal] = useState<Trip | null>(null);

  // Form states
  const [source, setSource] = useState('');
  const [destination, setDestination] = useState('');
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [selectedDriverId, setSelectedDriverId] = useState('');
  const [cargoWeight, setCargoWeight] = useState('');
  const [plannedDistance, setPlannedDistance] = useState('');
  const [revenue, setRevenue] = useState('');

  // Trip completion states
  const [finalOdo, setFinalOdo] = useState('');
  const [fuelLiters, setFuelLiters] = useState('');
  const [fuelCost, setFuelCost] = useState('');

  // Message states
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const clearMessages = () => {
    setErrorMsg('');
    setSuccessMsg('');
  };

  const handleOpenCreate = () => {
    clearMessages();
    setSource('');
    setDestination('');
    
    // Auto select first eligible available vehicle/driver
    const firstAvailVeh = vehicles.find(v => v.status === 'Available');
    const firstAvailDr = drivers.find(d => {
      const expired = new Date(d.licenseExpiryDate) < new Date('2026-07-12');
      return d.status === 'Available' && !expired;
    });

    setSelectedVehicleId(firstAvailVeh?.id || '');
    setSelectedDriverId(firstAvailDr?.id || '');
    setCargoWeight('');
    setPlannedDistance('');
    setRevenue('');
    setShowCreateModal(true);
  };

  const submitCreate = (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();

    if (!source.trim() || !destination.trim() || !selectedVehicleId || !selectedDriverId || !cargoWeight || !plannedDistance) {
      setErrorMsg('Please fill out all mandatory fields.');
      return;
    }

    const weightNum = parseInt(cargoWeight);
    const distNum = parseInt(plannedDistance);
    const revNum = revenue ? parseFloat(revenue) : distNum * 3.5; // default revenue

    // Client-side quick validations
    const vehicle = vehicles.find(v => v.id === selectedVehicleId);
    if (vehicle) {
      if (vehicle.status === 'In Shop' || vehicle.status === 'Retired') {
        setErrorMsg('Selected vehicle is in repair shop or retired.');
        return;
      }
      if (weightNum > vehicle.maxLoadCapacity) {
        setErrorMsg(`Cargo weight (${weightNum} kg) exceeds vehicle's maximum load capacity (${vehicle.maxLoadCapacity} kg).`);
        return;
      }
    }

    const driver = drivers.find(d => d.id === selectedDriverId);
    if (driver) {
      const isExpired = new Date(driver.licenseExpiryDate) < new Date('2026-07-12');
      if (isExpired || driver.status === 'Suspended') {
        setErrorMsg(`Driver is ineligible because of an expired license or suspension.`);
        return;
      }
    }

    const res = onCreateTrip({
      source: source.trim(),
      destination: destination.trim(),
      vehicleId: selectedVehicleId,
      driverId: selectedDriverId,
      cargoWeight: weightNum,
      plannedDistance: distNum,
      revenue: revNum
    });

    if (res.success) {
      setSuccessMsg('Trip plan drafted successfully!');
      setTimeout(() => {
        setShowCreateModal(false);
        clearMessages();
      }, 1500);
    } else {
      setErrorMsg(res.error || 'Failed to draft trip.');
    }
  };

  const handleDispatch = (id: string) => {
    clearMessages();
    const res = onDispatchTrip(id);
    if (!res.success) {
      alert(`Dispatch Validation Failure:\n${res.error}`);
    }
  };

  const handleOpenComplete = (trip: Trip) => {
    const v = vehicles.find(veh => veh.id === trip.vehicleId);
    setFinalOdo(v ? (v.odometer + trip.plannedDistance).toString() : '');
    setFuelLiters(Math.round(trip.plannedDistance * 0.3).toString()); // sensible default fuel
    setFuelCost(Math.round(trip.plannedDistance * 0.3 * 1.5).toString()); // sensible cost
    setShowCompleteModal(trip);
  };

  const submitComplete = (e: React.FormEvent) => {
    e.preventDefault();
    if (!showCompleteModal) return;

    const odo = parseInt(finalOdo);
    const lit = parseFloat(fuelLiters);
    const cost = parseFloat(fuelCost);

    const vehicle = vehicles.find(v => v.id === showCompleteModal.vehicleId);
    if (vehicle && odo <= vehicle.odometer) {
      alert(`Odometer reading mismatch! The final odometer (${odo} km) must exceed the starting odometer (${vehicle.odometer} km).`);
      return;
    }

    const res = onCompleteTrip(showCompleteModal.id, odo, lit, cost);
    if (res.success) {
      setShowCompleteModal(null);
    } else {
      alert(`Failed to complete trip: ${res.error}`);
    }
  };

  // Pre-filter list lists for Dispatch pools
  const eligibleVehicles = vehicles.filter(v => v.status !== 'Retired' && v.status !== 'In Shop');
  const eligibleDrivers = drivers.filter(d => {
    const isExpired = new Date(d.licenseExpiryDate) < new Date('2026-07-12');
    return d.status !== 'Suspended' && !isExpired;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Trip Management & Dispatch
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Organize distribution schedules, enforce capacity limits, and complete freight operations.
          </p>
        </div>

        {canModify && (
          <button
            onClick={handleOpenCreate}
            className="flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wider font-mono font-bold bg-blue-600 hover:bg-blue-500 text-white rounded shadow hover:scale-101 transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Create Trip
          </button>
        )}
      </div>

      {/* TRIP METRICS SUMMARY */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm text-center">
          <p className="text-[10px] text-slate-400 font-mono uppercase">Draft Plans</p>
          <p className="text-xl font-bold text-slate-800 dark:text-white mt-0.5">
            {trips.filter(t => t.status === 'Draft').length}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm text-center">
          <p className="text-[10px] text-slate-400 font-mono uppercase">Active Dispatched</p>
          <p className="text-xl font-bold text-blue-500 mt-0.5">
            {trips.filter(t => t.status === 'Dispatched').length}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm text-center">
          <p className="text-[10px] text-slate-400 font-mono uppercase">Completed Jobs</p>
          <p className="text-xl font-bold text-emerald-500 mt-0.5">
            {trips.filter(t => t.status === 'Completed').length}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm text-center">
          <p className="text-[10px] text-slate-400 font-mono uppercase">Cancelled</p>
          <p className="text-xl font-bold text-rose-500 mt-0.5">
            {trips.filter(t => t.status === 'Cancelled').length}
          </p>
        </div>
      </div>

      {/* DISPATCH BOARD GROUPS */}
      <div className="space-y-6">
        {/* GROUP 1: ACTIVE DISPATCHED TRIPS */}
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-800 dark:text-white flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-ping" />
            Active En-Route Deliveries ({trips.filter(t => t.status === 'Dispatched').length})
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {trips.filter(t => t.status === 'Dispatched').map((t) => {
              const v = vehicles.find(veh => veh.id === t.vehicleId);
              const d = drivers.find(drv => drv.id === t.driverId);
              return (
                <div key={t.id} className="bg-white dark:bg-slate-900 rounded-xl border border-blue-500/30 p-5 shadow-sm space-y-4">
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <div className="text-[10px] bg-blue-500/10 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded inline-block font-bold">
                        DISPATCHED
                      </div>
                      <p className="text-xs text-slate-400 font-mono">Job ID: {t.id}</p>
                    </div>
                    {canModify && (
                      <button
                        onClick={() => handleOpenComplete(t)}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-lg shadow cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Complete Job
                      </button>
                    )}
                  </div>

                  {/* Route Indicator */}
                  <div className="flex items-center gap-3">
                    <div className="flex flex-col items-center">
                      <div className="w-2 h-2 rounded-full bg-slate-400" />
                      <div className="w-0.5 h-8 bg-dashed bg-slate-300 dark:bg-slate-700" />
                      <div className="w-2.5 h-2.5 rounded bg-blue-500" />
                    </div>
                    <div className="text-xs space-y-3.5">
                      <div>
                        <span className="text-[10px] font-mono text-slate-400 uppercase block">Source</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">{t.source}</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-mono text-slate-400 uppercase block">Destination</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">{t.destination}</span>
                      </div>
                    </div>
                  </div>

                  {/* Operational Details */}
                  <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-50 dark:border-slate-800/80 text-xs text-center">
                    <div className="bg-slate-50 dark:bg-slate-950 p-2 rounded">
                      <span className="text-[9px] text-slate-400 font-mono block uppercase">Vehicle</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">{v?.registrationNumber || 'N/A'}</span>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-950 p-2 rounded">
                      <span className="text-[9px] text-slate-400 font-mono block uppercase">Driver</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">{d?.name.split(' ')[0] || 'N/A'}</span>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-950 p-2 rounded">
                      <span className="text-[9px] text-slate-400 font-mono block uppercase">Cargo</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">{t.cargoWeight} kg</span>
                    </div>
                  </div>
                </div>
              );
            })}

            {trips.filter(t => t.status === 'Dispatched').length === 0 && (
              <div className="col-span-full border border-dashed border-slate-200 dark:border-slate-800 p-6 text-center text-xs text-slate-400 font-mono rounded-xl">
                No active deliveries en-route currently.
              </div>
            )}
          </div>
        </div>

        {/* GROUP 2: DRAFTS BOARD */}
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-800 dark:text-white">
            Trip Planner Draft Board ({trips.filter(t => t.status === 'Draft').length})
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {trips.filter(t => t.status === 'Draft').map((t) => {
              const v = vehicles.find(veh => veh.id === t.vehicleId);
              const d = drivers.find(drv => drv.id === t.driverId);

              // Check constraints
              const driverBusy = d?.status === 'On Trip';
              const vehicleBusy = v?.status === 'On Trip';
              const weightExceeded = v ? t.cargoWeight > v.maxLoadCapacity : false;
              const hasIssues = driverBusy || vehicleBusy || weightExceeded;

              return (
                <div key={t.id} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-5 shadow-sm space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded inline-block font-bold">
                        DRAFT
                      </span>
                      <p className="text-xs text-slate-400 font-mono mt-0.5">Job ID: {t.id}</p>
                    </div>

                    {canModify && (
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleDispatch(t.id)}
                          title="Dispatch Cargo Job"
                          className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-lg shadow cursor-pointer"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          Dispatch
                        </button>
                        <button
                          onClick={() => onCancelTrip(t.id)}
                          title="Cancel Trip"
                          className="p-1.5 rounded bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white transition-colors cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Errors alerts */}
                  {hasIssues && (
                    <div className="p-2.5 bg-rose-500/10 border border-rose-500/20 rounded-lg text-[11px] text-rose-500 space-y-1">
                      {driverBusy && <p>&bull; Driver {d?.name} is currently assigned to another trip.</p>}
                      {vehicleBusy && <p>&bull; Vehicle {v?.registrationNumber} is currently assigned to another trip.</p>}
                      {weightExceeded && <p>&bull; Cargo Weight ({t.cargoWeight} kg) exceeds {v?.registrationNumber}&apos;s limit ({v?.maxLoadCapacity} kg).</p>}
                    </div>
                  )}

                  {/* Route Indicator */}
                  <div className="text-xs space-y-1">
                    <p className="text-slate-500"><strong className="text-slate-700 dark:text-slate-300">From:</strong> {t.source}</p>
                    <p className="text-slate-500"><strong className="text-slate-700 dark:text-slate-300">To:</strong> {t.destination}</p>
                    <p className="text-slate-500"><strong className="text-slate-700 dark:text-slate-300">Distance:</strong> {t.plannedDistance} km &bull; <strong className="text-slate-700 dark:text-slate-300">Revenue:</strong> ₹{t.revenue}</p>
                  </div>

                  {/* Resource Selection */}
                  <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-50 dark:border-slate-800/80 text-xs text-center">
                    <div className="bg-slate-50 dark:bg-slate-950 p-2 rounded">
                      <span className="text-[9px] text-slate-400 font-mono block uppercase">Selected Vehicle</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">{v?.registrationNumber || 'N/A'}</span>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-950 p-2 rounded">
                      <span className="text-[9px] text-slate-400 font-mono block uppercase">Selected Driver</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">{d?.name.split(' ')[0] || 'N/A'}</span>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-950 p-2 rounded">
                      <span className="text-[9px] text-slate-400 font-mono block uppercase">Cargo Weight</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">{t.cargoWeight} kg</span>
                    </div>
                  </div>
                </div>
              );
            })}

            {trips.filter(t => t.status === 'Draft').length === 0 && (
              <div className="col-span-full border border-dashed border-slate-200 dark:border-slate-800 p-6 text-center text-xs text-slate-400 font-mono rounded-xl">
                No drafted plans in the dispatch log.
              </div>
            )}
          </div>
        </div>

        {/* GROUP 3: HISTORIC DELIVERIES */}
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-800 dark:text-white flex items-center gap-1.5">
            <History className="w-4 h-4 text-slate-400" />
            Completed Fleet History ({trips.filter(t => t.status === 'Completed' || t.status === 'Cancelled').length})
          </h2>

          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 overflow-hidden shadow-sm">
            <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-slate-800/50 text-[10px] text-slate-400 uppercase tracking-wider font-mono border-b border-slate-100 dark:border-slate-800">
                <tr>
                  <th className="px-5 py-3">Route</th>
                  <th className="px-5 py-3">Vehicle / Driver</th>
                  <th className="px-5 py-3">Distance</th>
                  <th className="px-5 py-3">Fuel Usage</th>
                  <th className="px-5 py-3">Revenue</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800/50">
                {trips.filter(t => t.status === 'Completed' || t.status === 'Cancelled').map((t) => {
                  const v = vehicles.find(veh => veh.id === t.vehicleId);
                  const d = drivers.find(drv => drv.id === t.driverId);
                  return (
                    <tr key={t.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                      <td className="px-5 py-3">
                        <div className="font-semibold text-slate-800 dark:text-slate-200">{t.source} &rarr; {t.destination}</div>
                        <div className="text-[10px] text-slate-400 font-mono">ID: {t.id}</div>
                      </td>
                      <td className="px-5 py-3">
                        <div className="text-slate-800 dark:text-slate-200 font-medium">{v?.registrationNumber}</div>
                        <div className="text-[10px] text-slate-400">{d?.name}</div>
                      </td>
                      <td className="px-5 py-3 font-mono">{t.actualDistance || t.plannedDistance} km</td>
                      <td className="px-5 py-3 font-mono">
                        {t.status === 'Completed' ? `${t.fuelConsumed} L` : '—'}
                      </td>
                      <td className="px-5 py-3 font-mono text-emerald-500 font-bold">
                        {t.status === 'Completed' ? `₹{t.revenue.toLocaleString()}` : '—'}
                      </td>
                      <td className="px-5 py-3">
                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold tracking-wide ${
                          t.status === 'Completed'
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                            : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                        }`}>
                          {t.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}

                {trips.filter(t => t.status === 'Completed' || t.status === 'Cancelled').length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-xs text-slate-400 font-mono">
                      No matching historical logs found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* --- CREATE TRIP FORM MODAL --- */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Plan Cargo Dispatch Trip</h3>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-slate-100 p-1 rounded">
                <X className="w-4 h-4" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs flex gap-2 items-center font-medium">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
            {successMsg && (
              <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs flex gap-2 items-center font-medium">
                <Check className="w-4 h-4 shrink-0 animate-bounce" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={submitCreate} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Source terminal *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dallas Depot"
                    value={source}
                    onChange={(e) => setSource(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Destination port *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Houston Port"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Select Active Vehicle *</label>
                <select
                  value={selectedVehicleId}
                  onChange={(e) => setSelectedVehicleId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                >
                  <option value="">-- Choose Vehicle --</option>
                  {eligibleVehicles.map((v) => {
                    const busy = v.status === 'On Trip';
                    return (
                      <option key={v.id} value={v.id} disabled={busy}>
                        {v.registrationNumber} ({v.name}) {busy ? '[On Trip]' : `[Max Capacity: ${v.maxLoadCapacity} kg]`}
                      </option>
                    );
                  })}
                </select>
                <span className="text-[10px] text-slate-400 mt-1 block leading-tight">
                  * In Shop or Retired vehicles are filtered out. Vehicles marked On Trip are blocked.
                </span>
              </div>

              <div>
                <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Assign Fleet Driver *</label>
                <select
                  value={selectedDriverId}
                  onChange={(e) => setSelectedDriverId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                >
                  <option value="">-- Choose Driver --</option>
                  {eligibleDrivers.map((d) => {
                    const busy = d.status === 'On Trip';
                    return (
                      <option key={d.id} value={d.id} disabled={busy}>
                        {d.name} {busy ? '[On Trip]' : `[Safety Score: ${d.safetyScore}]`}
                      </option>
                    );
                  })}
                </select>
                <span className="text-[10px] text-slate-400 mt-1 block leading-tight">
                  * Drivers with expired licenses or Suspended profiles are hidden.
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Cargo Weight (kg) *</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 450"
                    value={cargoWeight}
                    onChange={(e) => setCargoWeight(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Planned Distance (km) *</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 80"
                    value={plannedDistance}
                    onChange={(e) => setPlannedDistance(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Estimated Revenue (₹)</label>
                <input
                  type="number"
                  placeholder="Leave empty for auto-estimate"
                  value={revenue}
                  onChange={(e) => setRevenue(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg text-xs shadow hover:scale-101 transition-all cursor-pointer mt-4"
              >
                Draft Cargo Dispatch Plan
              </button>
            </form>
          </div>
        </div>
      )}

      {/* --- COMPLETE TRIP FORM MODAL --- */}
      {showCompleteModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Record Trip Completion Logs</h3>
                <p className="text-[10px] text-slate-400">Route: {showCompleteModal.source} &rarr; {showCompleteModal.destination}</p>
              </div>
              <button onClick={() => setShowCompleteModal(null)} className="text-slate-400 hover:text-slate-100 p-1 rounded">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={submitComplete} className="space-y-4">
              <div>
                <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">
                  Final Odometer Reading (km) *
                </label>
                <input
                  type="number"
                  required
                  placeholder="Enter final value"
                  value={finalOdo}
                  onChange={(e) => setFinalOdo(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                />
                <span className="text-[10px] text-slate-400 block mt-1">
                  Starting odometer is: {vehicles.find(v => v.id === showCompleteModal.vehicleId)?.odometer.toLocaleString()} km.
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Fuel Consumed (Liters) *</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    placeholder="Liters used"
                    value={fuelLiters}
                    onChange={(e) => setFuelLiters(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase font-mono">Total Fuel Cost (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="Total amount"
                    value={fuelCost}
                    onChange={(e) => setFuelCost(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                  />
                </div>
              </div>

              <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-lg text-[11px] leading-relaxed">
                <strong>Business Rule Impact:</strong> Completing this trip returns vehicle status and driver status back to &quot;Available&quot;, increases the vehicle odometer, and appends fuel logs to analytics automatically.
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCompleteModal(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-200 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-lg shadow-sm hover:scale-102 transition-all cursor-pointer"
                >
                  Submit & Complete
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
