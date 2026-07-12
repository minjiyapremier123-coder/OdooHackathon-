import React, { useState } from 'react';
import { 
  Plus, 
  Wrench, 
  Calendar, 
  CheckCircle2, 
  Trash2, 
  AlertTriangle, 
  Check, 
  X,
  Clock,
  Info
} from 'lucide-react';
import { MaintenanceLog, Vehicle } from '../types';

interface MaintenanceViewProps {
  maintenanceLogs: MaintenanceLog[];
  vehicles: Vehicle[];
  onAddMaintenance: (log: Omit<MaintenanceLog, 'id' | 'startDate' | 'status'>) => void;
  onCompleteMaintenance: (logId: string) => void;
  onDeleteMaintenance: (logId: string) => void;
  canModify: boolean; // Fleet Manager / Financial Analyst check
}

export default function MaintenanceView({
  maintenanceLogs,
  vehicles,
  onAddMaintenance,
  onCompleteMaintenance,
  onDeleteMaintenance,
  canModify
}: MaintenanceViewProps) {
  const [showAddModal, setShowAddModal] = useState(false);

  // Form states
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [description, setDescription] = useState('');
  const [cost, setCost] = useState('');

  // Messages state
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleOpenAdd = () => {
    setErrorMsg('');
    setSuccessMsg('');
    setDescription('');
    setCost('');
    // select first available/eligible vehicle
    const firstAvail = vehicles.find(v => v.status === 'Available');
    setSelectedVehicleId(firstAvail?.id || '');
    setShowAddModal(true);
  };

  const submitAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!selectedVehicleId || !description.trim() || !cost) {
      setErrorMsg('Please fill out all fields.');
      return;
    }

    onAddMaintenance({
      vehicleId: selectedVehicleId,
      description: description.trim(),
      cost: parseFloat(cost)
    });

    setSuccessMsg('Vehicle successfully checked into shop & log recorded.');
    setTimeout(() => {
      setShowAddModal(false);
      setErrorMsg('');
      setSuccessMsg('');
    }, 1500);
  };

  // Pre-filter available vehicles to dispatch to shop
  const eligibleVehicles = vehicles.filter(v => v.status === 'Available');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Maintenance & Service Workshop
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Monitor mechanical issues, service logs, repair expenses, and shop state durations.
          </p>
        </div>

        {canModify && (
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wider font-mono font-bold bg-blue-600 hover:bg-blue-500 text-white rounded shadow hover:scale-101 transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Schedule Maintenance
          </button>
        )}
      </div>

      {/* QUICK STATUS METRICS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="p-2.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-mono block uppercase">Active In Shop</span>
            <span className="text-xl font-bold text-slate-800 dark:text-white">{maintenanceLogs.filter(m => m.status === 'Active').length} Vehicles</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-mono block uppercase">Completed Services</span>
            <span className="text-xl font-bold text-slate-800 dark:text-white">{maintenanceLogs.filter(m => m.status === 'Completed').length} Orders</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="p-2.5 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
            <Wrench className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-mono block uppercase">Cumulative Repair Cost</span>
            <span className="text-xl font-bold text-slate-800 dark:text-white">
              ${maintenanceLogs.reduce((acc, curr) => acc + curr.cost, 0).toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* SERVICE WORK LOGS GRID */}
      <div className="space-y-4">
        <h2 className="text-sm font-semibold text-slate-800 dark:text-white flex items-center gap-2">
          Service Log Ledger
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {maintenanceLogs.map((log) => {
            const vehicle = vehicles.find(v => v.id === log.vehicleId);
            const isCompleted = log.status === 'Completed';

            return (
              <div 
                key={log.id} 
                className={`bg-white dark:bg-slate-900 rounded-xl border p-5 shadow-sm space-y-4 relative overflow-hidden ${
                  isCompleted 
                    ? 'border-slate-100 dark:border-slate-800/80 opacity-75' 
                    : 'border-amber-500/30'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold tracking-wide ${
                      isCompleted
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                    }`}>
                      {log.status.toUpperCase()}
                    </span>
                    <p className="text-xs text-slate-400 font-mono mt-1">Ticket ID: {log.id}</p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {!isCompleted && canModify && (
                      <button
                        onClick={() => {
                          if (confirm('Complete repairs and restore this vehicle to operational service?')) {
                            onCompleteMaintenance(log.id);
                          }
                        }}
                        className="flex items-center gap-1 px-3 py-1 text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-lg shadow cursor-pointer"
                      >
                        <Check className="w-3 h-3" />
                        Complete Repairs
                      </button>
                    )}

                    {canModify && (
                      <button
                        onClick={() => {
                          if (confirm('Permanently delete this service ticket?')) {
                            onDeleteMaintenance(log.id);
                          }
                        }}
                        className="p-1.5 rounded text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-all cursor-pointer"
                        title="Delete Ticket"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Wrench className="w-4 h-4 text-slate-400" />
                    <span className="font-semibold text-slate-800 dark:text-slate-100">{log.description}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-50 dark:border-slate-800/60 text-xs">
                    <div>
                      <span className="text-slate-400 font-mono text-[9px] block uppercase">Target Vehicle</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">
                        {vehicle ? `${vehicle.registrationNumber} (${vehicle.name})` : 'Unknown Asset'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-mono text-[9px] block uppercase">Odometer</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">
                        {vehicle ? `${vehicle.odometer.toLocaleString()} km` : '—'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-mono text-[9px] block uppercase">Scheduled Date</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {log.startDate}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-mono text-[9px] block uppercase">Repair Cost</span>
                      <span className="font-extrabold text-slate-900 dark:text-slate-100">
                        ₹{log.cost.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {maintenanceLogs.length === 0 && (
            <div className="col-span-full border border-dashed border-slate-200 dark:border-slate-800 p-8 text-center text-xs text-slate-400 font-mono rounded-xl">
              No current or historical maintenance log entries found.
            </div>
          )}
        </div>
      </div>

      {/* --- SCHEDULE MAINTENANCE FORM MODAL --- */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-sans">Open Maintenance Service Ticket</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-100 p-1 rounded">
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

            <form onSubmit={submitAdd} className="space-y-4">
              <div>
                <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Select Target Vehicle *</label>
                <select
                  value={selectedVehicleId}
                  onChange={(e) => setSelectedVehicleId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                >
                  <option value="">-- Choose Vehicle --</option>
                  {eligibleVehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.registrationNumber} ({v.name}) [Odo: {v.odometer} km]
                    </option>
                  ))}
                </select>
                <span className="text-[10px] text-slate-400 mt-1 block">
                  * Only &quot;Available&quot; vehicles can be booked into the workshop.
                </span>
              </div>

              <div>
                <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Mechanical Description *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Engine oil change, brake alignment..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Estimated Repairs Cost (₹) *</label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 150"
                  value={cost}
                  onChange={(e) => setCost(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                />
              </div>

              <div className="p-3 bg-amber-500/10 text-amber-500 rounded-lg text-xs leading-relaxed">
                <strong>Business Rule Impact:</strong> Checking a vehicle into workshop instantly sets its status to &quot;In Shop&quot;, which blocks it from appearing in any driver selection pools for future trips.
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs shadow hover:scale-101 transition-all cursor-pointer mt-2"
              >
                Log Ticket & Book Vehicle In Shop
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
