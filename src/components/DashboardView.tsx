import React, { useState } from 'react';
import { 
  TrendingUp, 
  CheckCircle, 
  AlertCircle, 
  Wrench, 
  MapPin, 
  FileText, 
  Users, 
  Activity,
  Filter,
  RefreshCw,
  Gauge
} from 'lucide-react';
import { Vehicle, Driver, Trip } from '../types';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell, 
  Legend,
  CartesianGrid
} from 'recharts';

interface DashboardViewProps {
  vehicles: Vehicle[];
  drivers: Driver[];
  trips: Trip[];
  setCurrentTab: (tab: string) => void;
}

export default function DashboardView({
  vehicles,
  drivers,
  trips,
  setCurrentTab
}: DashboardViewProps) {
  // Filters state
  const [selectedType, setSelectedType] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [selectedRegion, setSelectedRegion] = useState<string>('All');

  // Reset filters
  const handleResetFilters = () => {
    setSelectedType('All');
    setSelectedStatus('All');
    setSelectedRegion('All');
  };

  // Filter vehicles
  const filteredVehicles = vehicles.filter(v => {
    const matchType = selectedType === 'All' || v.type === selectedType;
    const matchStatus = selectedStatus === 'All' || v.status === selectedStatus;
    const matchRegion = selectedRegion === 'All' || v.region === selectedRegion;
    return matchType && matchStatus && matchRegion;
  });

  // Filter drivers based on region
  const filteredDrivers = drivers.filter(d => {
    const matchRegion = selectedRegion === 'All' || d.region === selectedRegion;
    return matchRegion;
  });

  // Filter trips based on filtered vehicles/drivers
  const filteredTrips = trips.filter(t => {
    const vehicle = vehicles.find(v => v.id === t.vehicleId);
    if (!vehicle) return false;
    const matchType = selectedType === 'All' || vehicle.type === selectedType;
    const matchRegion = selectedRegion === 'All' || vehicle.region === selectedRegion;
    return matchType && matchRegion;
  });

  // Calculate KPIs
  const totalVehicles = filteredVehicles.length;
  const activeVehicles = filteredVehicles.filter(v => v.status === 'On Trip').length;
  const availableVehicles = filteredVehicles.filter(v => v.status === 'Available').length;
  const inMaintenanceVehicles = filteredVehicles.filter(v => v.status === 'In Shop').length;
  const retiredVehicles = filteredVehicles.filter(v => v.status === 'Retired').length;

  const activeTrips = filteredTrips.filter(t => t.status === 'Dispatched').length;
  const pendingTrips = filteredTrips.filter(t => t.status === 'Draft').length;
  const completedTrips = filteredTrips.filter(t => t.status === 'Completed').length;

  const driversOnDuty = filteredDrivers.filter(d => d.status === 'Available' || d.status === 'On Trip').length;

  // Utilization % = (On Trip Vehicles / Active Fleet) * 100
  // Active Fleet = Total Vehicles - Retired
  const activeFleetCount = totalVehicles - retiredVehicles;
  const fleetUtilization = activeFleetCount > 0 
    ? Math.round((activeVehicles / activeFleetCount) * 100) 
    : 0;

  // Prepare data for status allocation chart
  const statusData = [
    { name: 'Available', value: availableVehicles, color: '#10b981' }, // emerald-500
    { name: 'On Trip', value: activeVehicles, color: '#3b82f6' }, // blue-500
    { name: 'In Shop', value: inMaintenanceVehicles, color: '#f59e0b' }, // amber-500
    { name: 'Retired', value: retiredVehicles, color: '#ef4444' }, // red-500
  ].filter(d => d.value > 0);

  // Default display if all are empty
  const hasStatusData = statusData.length > 0;

  // Prepare vehicle model load capacity comparison
  const capacityData = filteredVehicles.slice(0, 6).map(v => ({
    name: v.registrationNumber,
    Capacity: v.maxLoadCapacity,
    Odometer: v.odometer / 100, // scaled for chart representation
  }));

  return (
    <div className="space-y-6">
      {/* Upper header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Fleet Operations Hub
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Real-time telemetry, dispatch status, and asset utilization.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={handleResetFilters}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/80 rounded-lg text-slate-700 dark:text-slate-200 shadow-sm transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Clear Filters
          </button>
        </div>
      </div>

      {/* FILTER PANEL */}
      <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-100 dark:border-slate-800 shadow-sm">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
            <Filter className="w-4 h-4 text-emerald-500" />
            <span className="text-sm font-semibold">Active Fleet Filters</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1 max-w-4xl">
            {/* Vehicle Type Filter */}
            <div>
              <label className="block text-[10px] text-slate-400 dark:text-slate-500 font-mono mb-1 uppercase tracking-wider">
                Vehicle Type
              </label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-xs rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option value="All">All Types</option>
                <option value="Truck">Truck</option>
                <option value="Van">Van</option>
                <option value="Sedan">Sedan</option>
                <option value="Bus">Bus</option>
                <option value="Reefer">Reefer</option>
              </select>
            </div>

            {/* Status Filter */}
            <div>
              <label className="block text-[10px] text-slate-400 dark:text-slate-500 font-mono mb-1 uppercase tracking-wider">
                Vehicle Status
              </label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-xs rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option value="All">All Statuses</option>
                <option value="Available">Available</option>
                <option value="On Trip">On Trip</option>
                <option value="In Shop">In Shop</option>
                <option value="Retired">Retired</option>
              </select>
            </div>

            {/* Region Filter */}
            <div>
              <label className="block text-[10px] text-slate-400 dark:text-slate-500 font-mono mb-1 uppercase tracking-wider">
                Region
              </label>
              <select
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-xs rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option value="All">All Regions</option>
                <option value="North">North</option>
                <option value="South">South</option>
                <option value="East">East</option>
                <option value="West">West</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* KPI METRIC CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* KPI 1: Active Vehicles */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="p-2.5 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-slate-400 dark:text-slate-500 font-mono tracking-wider uppercase">Active Fleet</div>
            <div className="text-xl font-bold text-slate-800 dark:text-white mt-0.5">{activeVehicles}</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Vehicles On Trip</div>
          </div>
        </div>

        {/* KPI 2: Available Vehicles */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-slate-400 dark:text-slate-500 font-mono tracking-wider uppercase">Available</div>
            <div className="text-xl font-bold text-slate-800 dark:text-white mt-0.5">{availableVehicles}</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Ready for dispatch</div>
          </div>
        </div>

        {/* KPI 3: Vehicles in Maintenance */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="p-2.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <Wrench className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-slate-400 dark:text-slate-500 font-mono tracking-wider uppercase">In Shop</div>
            <div className="text-xl font-bold text-slate-800 dark:text-white mt-0.5">{inMaintenanceVehicles}</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Undergoing service</div>
          </div>
        </div>

        {/* KPI 4: Fleet Utilization */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="p-2.5 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400">
            <Gauge className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-slate-400 dark:text-slate-500 font-mono tracking-wider uppercase">Utilization</div>
            <div className="text-xl font-bold text-slate-800 dark:text-white mt-0.5">{fleetUtilization}%</div>
            <div className="text-[10px] text-slate-500 mt-0.5">On Trip vs Active Fleet</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {/* KPI 5: Active Trips */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="p-2.5 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-slate-400 dark:text-slate-500 font-mono tracking-wider uppercase">Active Deliveries</div>
            <div className="text-xl font-bold text-slate-800 dark:text-white mt-0.5">{activeTrips}</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Currently in transit</div>
          </div>
        </div>

        {/* KPI 6: Pending Trips */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="p-2.5 rounded-lg bg-slate-500/10 text-slate-600 dark:text-slate-400">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-slate-400 dark:text-slate-500 font-mono tracking-wider uppercase">Pending Trips</div>
            <div className="text-xl font-bold text-slate-800 dark:text-white mt-0.5">{pendingTrips}</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Saved in draft board</div>
          </div>
        </div>

        {/* KPI 7: Drivers On Duty */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm col-span-2 md:col-span-1 flex items-center gap-4">
          <div className="p-2.5 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-slate-400 dark:text-slate-500 font-mono tracking-wider uppercase">Drivers On Duty</div>
            <div className="text-xl font-bold text-slate-800 dark:text-white mt-0.5">{driversOnDuty}</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Active / Ready regional staff</div>
          </div>
        </div>
      </div>

      {/* CHARTS SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Status Allocation - Pie */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-800 dark:text-white mb-1">
              Vehicle Status Allocation
            </h3>
            <p className="text-[11px] text-slate-400 mb-4">Percentage breakdown of your current selected vehicles.</p>
          </div>

          <div className="h-48 relative flex items-center justify-center">
            {hasStatusData ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1e293b', 
                      borderRadius: '8px', 
                      color: '#fff', 
                      border: 'none',
                      fontSize: '11px'
                    }} 
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-xs text-slate-400 font-mono">No matching vehicles</div>
            )}
            {hasStatusData && (
              <div className="absolute flex flex-col items-center">
                <span className="text-2xl font-extrabold text-slate-800 dark:text-white">{totalVehicles}</span>
                <span className="text-[9px] text-slate-400 uppercase font-mono">Vehicles</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-slate-50 dark:border-slate-800">
            {statusData.map((d) => (
              <div key={d.name} className="flex items-center gap-1.5 text-xs">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                <span className="text-slate-600 dark:text-slate-400 font-medium">{d.name}</span>
                <span className="text-slate-400 ml-auto font-mono text-[11px]">{d.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Load Capacities - Bar */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm lg:col-span-2 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-800 dark:text-white mb-1">
              Active Vehicles Cargo Limit Capacity
            </h3>
            <p className="text-[11px] text-slate-400 mb-4">Maximum load capacity comparisons per active asset (kg).</p>
          </div>

          <div className="h-56">
            {capacityData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={capacityData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1e293b', 
                      borderRadius: '8px', 
                      color: '#fff', 
                      border: 'none',
                      fontSize: '11px'
                    }} 
                  />
                  <Bar dataKey="Capacity" fill="#10b981" radius={[4, 4, 0, 0]} barSize={28} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400 font-mono">
                No matching vehicle capacity logs available
              </div>
            )}
          </div>

          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
            <span>* Displaying top assets in chosen filters</span>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-emerald-500 rounded" />
              <span className="font-mono text-slate-600 dark:text-slate-400">Load Limit (kg)</span>
            </div>
          </div>
        </div>
      </div>

      {/* FILTERED ASSETS OVERVIEW PANEL */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-50 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-800 dark:text-white">Active Fleet Radar</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Quick lookup of filtered fleet vehicles and regions</p>
          </div>
          <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-mono px-2 py-1 rounded">
            {filteredVehicles.length} of {vehicles.length} assets
          </span>
        </div>

        {filteredVehicles.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400 font-mono">
            No vehicle records match the current filter selection. Try adjusting your parameters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
              <thead className="bg-slate-50/70 dark:bg-slate-800/50 text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono border-b border-slate-100 dark:border-slate-800">
                <tr>
                  <th className="px-5 py-3 font-semibold">Reg. ID</th>
                  <th className="px-5 py-3 font-semibold">Model / Type</th>
                  <th className="px-5 py-3 font-semibold">Region</th>
                  <th className="px-5 py-3 font-semibold">Load Limit</th>
                  <th className="px-5 py-3 font-semibold">Odometer</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800/60">
                {filteredVehicles.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="px-5 py-3 font-mono font-semibold text-slate-900 dark:text-white">{v.registrationNumber}</td>
                    <td className="px-5 py-3">
                      <div className="font-medium text-slate-800 dark:text-slate-200">{v.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{v.type}</div>
                    </td>
                    <td className="px-5 py-3">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        {v.region}
                      </span>
                    </td>
                    <td className="px-5 py-3 font-mono">{v.maxLoadCapacity.toLocaleString()} kg</td>
                    <td className="px-5 py-3 font-mono">{v.odometer.toLocaleString()} km</td>
                    <td className="px-5 py-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold tracking-wide ${
                        v.status === 'Available'
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                          : v.status === 'On Trip'
                            ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                            : v.status === 'In Shop'
                              ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                              : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                      }`}>
                        {v.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
